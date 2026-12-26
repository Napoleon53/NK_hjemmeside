/* =====================================================================
   tegneserie.js - forsoeget opsummeret i ruder

   Alle tre gamle tegneserier (sc2.7, sc6.8, sc8.6) var det samme moenster
   skrevet tre gange: hver rude er ET UDSNIT AF TEGNEBORDET, tegnet med
   scenens egne tegnefunktioner ud fra en GEMT TILSTAND - ikke en ny
   tegning - plus et lag ovenpaa med pil, lup og etiketter, og en sidste
   rude med resultatskemaet. Her staar maskineriet én gang.

   Reglen er den samme som journalens: ruden viser glasset, som det saa
   ud, da eleven noterede det, og ikke som det ser ud nu. Derfor tager
   rammen et oejebliksbillede - en loesreven kopi af genstanden - og
   tegner det med T.tegnBeholder og de andre af tegningens funktioner.
   Kopien er den samme slags, journalen allerede gemmer sammen med hvert
   svar; den er bare fuld nok til at kunne tegnes.

   ----- En rude -------------------------------------------------------

       { tekst:   "Glas 1 fik Fe(NO3)3 og blev moerkere.",
         udsnit:  { x: 300, y: 300, b: 420 },   // i tegnebordets enheder
         ting:    [ kopi1, kopi2 ],             // gemt tilstand
         tegn:    function (ctx) { … },         // mere, i tegnebordsenheder
         oven:    function (ctx, pt) { … },     // i rudens pixels
         froe:    3,                            // deterministisk tilfaeldighed
         fejl:    true,                         // roed rude
         ren:     true,                         // ingen scene, kun oven
         bred:    true,                         // fylder hele raekken
         dom:     function (div) { … } }        // frit indhold, fx en tabel

   udsnit er et vindue ind i tegnebordet: x, y er oeverste venstre hjoerne
   og b bredden. Hoejden foelger rudens forhold af sig selv, saa et udsnit
   aldrig kan blive forvraenget. pt(x, y) i oven omregner fra
   tegnebordets enheder til rudens pixels, saa en pil kan pege fra noget
   i scenen ud til en etiket ved siden af.

   ----- Deterministisk tilfaeldighed ----------------------------------
   Scenen bruger Math.random nogle steder (draaber, skaar, kugler i
   boblen). En tegneserie, der saa forskellig ud hver gang, den blev
   aabnet, ville vaere en anden slags dokument. Derfor laaner rammen
   Math.random, mens en rude tegnes, og giver den et froe pr. rude:
   samme rude, samme billede, hver gang.

   ----- Laasen --------------------------------------------------------
   Som quizzen: kravet er et almindeligt vilkaar (vilkaar.js) i sidens
   valg, saa serien aabner af sig selv, naar eleven har gjort det, der
   skulle til.

   M23: knappen #serieknap staar i topbaren ved siden af Teori og Noter,
   ikke i et kort i hoejre panel. Mens kravet ikke er opfyldt, faar den
   klassen laast (haengelaasen og den daempede skrift staar i grund.css)
   og den laaste tekst som title, saa et ophold med musen siger, hvorfor
   den ikke kan bruges. Den saettes IKKE disabled: en disabled knap viser
   ingen title. Et klik paa den laaste knap (og tasten G) siger det samme
   i scenebeskeden - se S.klik. Et forsoeg, der stadig har det gamle kort
   med #serie-laast, virker som foer: linjen skrives, hvis den findes.

       NK.Side.start({ … serie: { krav: { journal: "billede", faerdig: true } },
                       ruder: function (bord, TS) { return [ … ]; } })

   Teksterne - overskriften, den laaste besked og den klare - staar i
   forsoegets tekst.js under noeglen "serie", saa al prosa i et forsoeg
   stadig kan laeses ét sted.

   ----- Markup'en i forsoegets index.html -----------------------------

     <button class="knap topknap" id="serieknap" type="button"
             title="Tegneserie (G)"> … Tegneserie</button>   (i topbaren)

     <div class="overlay" id="serie">
         <div class="overlay-boks bred" role="dialog" aria-labelledby="serie-titel">
             <h2 id="serie-titel">Tegneserien</h2>
             <p class="besked" id="serie-tekst"></p>
             <div class="serie" id="serie-ruder"></div>
             <div class="knaprad"><button class="knap blaa" id="serie-luk" type="button">Luk</button></div>
         </div>
     </div>

   Stilen (.serie, .rude, .rude.fejl, .rude.bred, .resultater) staar i
   laboratoriet/css/grund.css.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = NK.Tegning;

    /* Rudens laerred i CSS-pixels. Laerredet straekkes til rudens bredde
       af CSS'en, saa tallene her afgoer forholdet og skarpheden, ikke
       stoerrelsen paa skaermen. En bred rude fylder hele raekken og faar
       derfor et laerred, der er tre gange saa bredt. */
    var B = 300, H = 214, BRED = 3;

    /* Rammens egne ord. Forsoeget skriver kun laast, klar og titel. */
    var ORD = {
        titel: "Tegneserien",
        laast: "Tegneserien er ikke låst op endnu.",
        klar: "Sådan gik forsøget."
    };

    function el(id) { return NK.el(id); }

    /* ----- Deterministisk tilfaeldighed ---------------------------------
       Et lille froe-drevet tal i stedet for Math.random, mens en rude
       tegnes. Samme rude, samme billede, hver gang. */
    function medFroe(froe, fn) {
        var gammel = Math.random, n = (froe || 1) >>> 0;
        Math.random = function () {
            n = (n * 1664525 + 1013904223) >>> 0;
            return n / 4294967296;
        };
        try { fn(); }
        finally { Math.random = gammel; }
    }

    /* ----- Oejebliksbilledet --------------------------------------------
       En genstand loesrevet fra bordet: nok til at blive tegnet, og
       intet af det, der hoerer til at staa paa et bord (baeres, valgt,
       boelger, markeret). p maa saettes, hvis genstanden skal staa et
       andet sted i ruden end paa sin plads i scenen. */
    function kopi(gg, p) {
        if (!gg) return null;
        var St = NK.Stof;
        var k = {
            navn: gg.navn, type: gg.type, anker: gg.anker, skala: gg.skala,
            kan: gg.kan, titel: gg.titel, overskrift: gg.overskrift, etiket: gg.etiket, nr: gg.nr,
            spec: gg.spec, skilt: gg.skilt,
            indhold: gg.indhold ? St.kopi(gg.indhold) : null,
            lag: gg.lag ? St.kopi(gg.lag) : null,
            lagBund: gg.lagBund,
            /* K5: den anden vaeskefase (M14) og alufolien hoerer til
               glasset, som det saa ud. Uden dem tegnes et glas med hexan
               oven paa vandet som et glas med vand alene. Et glas, der
               aldrig har haft nogen af delene, faar null og 0 og tegnes
               som foer. */
            fase2: gg.fase2 ? St.kopi(gg.fase2) : null,
            folieVis: gg.folieVis || 0,
            bund: 1, korn: [], niveau: null, bobler: [],
            p: p ? { x: p.x, y: p.y, v: p.v || 0 } : { x: gg.p.x, y: gg.p.y, v: gg.p.v },
            valgt: false, skjult: false, fremhaev: false, i: null, paa: null
        };
        /* K7: et glas, der opsamler gas, har sit gasrum, sit vand og sin
           dug, og en trykflaske sin gas og sine piktogrammer - uden dem
           tegnes maaleglasset paa hovedet tomt og flasken uden maerker.
           Flammefronten er slukket; et forsoeg, der vil vise den, saetter
           den selv paa kopien, som det saetter braenderens taendt.
           Kun genstande, der har felterne, faar dem, saa alt andet kopieres
           som foer. */
        if (gg.gasrum) {
            k.gasrum = St.gasrum({ T: gg.gasrum.T, umol: gg.gasrum.n });
            k.vand = gg.vand || 0;
            k.dug = gg.dug || 0;
            k.front = -1;
            k.frontAlfa = 0;
        }
        if (gg.kan && gg.kan.trykflaske) {
            k.gas = gg.gas;
            k.maerker = (gg.maerker || []).slice();
            k.flow = 0;
        }
        return k;
    }

    /* Flere paa én gang, hver paa sin egen plads i scenen */
    function gem(bord, navne) {
        if (!bord) return [];
        if (!navne) navne = bord.liste.map(function (gg) { return gg.navn; });
        return navne.map(function (n) {
            return typeof n === "string" ? kopi(bord.g[n]) : kopi(bord.g[n.navn], n);
        }).filter(function (k) { return !!k; });
    }

    /* Stiller kopier paa en raekke med lige stor afstand */
    function paaRaekke(kopier, x0, y, afstand) {
        kopier.forEach(function (k, i) {
            if (k) k.p = { x: x0 + i * afstand, y: y, v: 0 };
        });
        return kopier;
    }

    /* ----- Scenens egne tegnefunktioner, uden et levende bord -----------
       Samme fordeling som bord.tegnGenstand, men uden det, der kun giver
       mening, mens der staar en haand over bordet. K5 lagde lampen og
       folien til, som scenen fik dem: lampen med sin lyskegle, naar
       kopien har taendt (forsoeget saetter det, som ved varmepladen), og
       folien oven paa glasset. */
    function tegnTing(ctx, gg, tid) {
        if (!gg) return;
        var t = gg.type, k = gg.kan || {};
        if (t && t.sprite && !k.holder && !k.varmer && !k.flamme && !k.vaegt && !k.luge
                && !k.dypper && !k.ph && !k.spatel && !k.roerer && !k.maaler && !k.lampe
                && !k.trykflaske && !k.kar && !k.opsamler) {
            T.skygge(ctx, gg.p.x - gg.anker.x + t.b / 2, t.b * 0.45, 0.3, gg.p.y - gg.anker.y + t.h - 3);
            NK.Sprites.tegnPositur(ctx, t.sprite, gg.p, gg.anker, undefined, gg.skala);
            T.tegnEtiket(ctx, gg);
            return;
        }
        if (k.flamme) T.tegnBraender(ctx, gg, tid);
        /* K7: trykflasken, karret og maaleglasset paa hovedet, som scenen
           tegner dem (bord.tegnGenstandHer). Karrets slanger og bobler
           saetter forsoeget selv paa kopien (slanger, bobler): uden et
           levende bord er der ingen flasker at regne dem af. */
        else if (k.trykflaske) T.tegnTrykflaske(ctx, gg, tid, gg.maerker);
        else if (k.kar) T.tegnKar(ctx, gg, tid, gg.slanger || []);
        else if (k.opsamler) T.tegnGasglas(ctx, gg, tid);
        /* K8: buretten i sit stativ, som scenen tegner den. Kopien har
           indholdet og kan tegnes; hanen er lukket, til forsoeget saetter
           taendt (og stroemTil for den hurtige straale) paa kopien - som
           braenderens og lampens taendt. Uden den gik buretten til
           tegnBeholder, som en holder uden form. */
        else if (k.buret) T.tegnBuret(ctx, gg, tid);
        else if (k.lampe) T.tegnLampe(ctx, gg, tid);
        else if (k.varmer) T.tegnVarmeplade(ctx, gg, tid);
        else if (k.vaegt) T.tegnVaegt(ctx, gg, gg.vaegtTekst || "", true);
        else if (k.luge) T.tegnLuge(ctx, gg, gg.skilt || "", 0, tid);
        else if (k.dypper) T.tegnPodetraad(ctx, gg);
        else if (k.ph) T.tegnPHmeter(ctx, gg, false);
        else if (k.holder) {
            gg.niveau = T.tegnBeholder(ctx, gg, tid, {});
            if (gg.folieVis > 0) T.tegnFolie(ctx, gg);
            if (gg.bobler && gg.bobler.length && !t.skjulIndhold) T.tegnBobler(ctx, gg, gg.bobler);
        }
        else if (k.spatel) T.tegnSpatel(ctx, gg);
        else if (k.roerer) T.tegnStav(ctx, gg);
        else if (k.maaler) T.tegnTermometer(ctx, gg, false);
    }

    /* ----- Laget ovenpaa: pil, etiket, lup, tavle, soejle ---------------
       Alt her regnes i rudens pixels, saa det staar lige skarpt, uanset
       hvor taet udsnittet gaar paa scenen. */
    function etiket(ctx, t, x, y, opt) {
        opt = opt || {};
        NK.tekst(ctx, t, x, y, {
            font: opt.font || "700 13px 'Segoe UI', sans-serif",
            justering: opt.justering || "center", linje: opt.linje || "middle",
            farve: opt.farve || "#dfe5ec", kant: opt.kant !== false,
            kantBredde: 3, kantFarve: "rgba(0, 0, 0, 0.65)"
        });
    }

    function pil(ctx, x1, y1, x2, y2, farve) {
        var v = Math.atan2(y2 - y1, x2 - x1);
        ctx.save();
        ctx.strokeStyle = farve || "#f2c53d";
        ctx.fillStyle = farve || "#f2c53d";
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2 - Math.cos(v) * 6, y2 - Math.sin(v) * 6);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - Math.cos(v - 0.5) * 9, y2 - Math.sin(v - 0.5) * 9);
        ctx.lineTo(x2 - Math.cos(v + 0.5) * 9, y2 - Math.sin(v + 0.5) * 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    /* En ring om noget i ruden, som en lup der peger paa det */
    function lup(ctx, x, y, r, farve) {
        ctx.save();
        ctx.strokeStyle = farve || "#f2c53d";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    /* En rude uden scene: en moerk tavle til tal og soejler */
    function tavle(ctx, m) {
        m = m || { b: B, h: H };
        ctx.save();
        ctx.fillStyle = "#1d2128";
        ctx.fillRect(0, 0, m.b, m.h);
        ctx.restore();
    }

    /* En vandret soejle med navn til venstre og tal til hoejre */
    function soejle(ctx, y, navn, del, tekst, farve) {
        etiket(ctx, navn, 14, y, { justering: "left", font: "600 12px 'Segoe UI', sans-serif", farve: "#c8ced6" });
        ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
        NK.rundtRekt(ctx, 104, y - 6, 130, 12, 6);
        ctx.fill();
        ctx.fillStyle = farve || "#f2c53d";
        NK.rundtRekt(ctx, 104, y - 6, 130 * NK.klamp(del, 0.02, 1), 12, 6);
        ctx.fill();
        if (tekst) etiket(ctx, tekst, 290, y, { justering: "right" });
    }

    /* ----- Resultatskemaet ----------------------------------------------
       En tabel af data. En celle er en streng eller et element, saa et
       forsoeg kan laegge en farveproeve eller et facit ind i den. */
    function tabel(raekker, klasse) {
        var t = document.createElement("table");
        t.className = "resultater" + (klasse ? " " + klasse : "");
        (raekker || []).forEach(function (r, nr) {
            var celler = r, hoved = nr === 0;
            if (r && r.celler) { celler = r.celler; hoved = !!r.hoved; }
            var tr = document.createElement("tr");
            celler.forEach(function (c, i) {
                var e = document.createElement(hoved || i === 0 ? "th" : "td");
                if (c === null || c === undefined) e.textContent = "";
                else if (typeof c === "string" || typeof c === "number") e.textContent = String(c);
                else e.appendChild(c);
                tr.appendChild(e);
            });
            t.appendChild(tr);
        });
        return t;
    }

    /* En celle med en farveproeve foran teksten og et facit under, hvis
       eleven svarede noget andet, end verden sagde */
    function svarCelle(o) {
        var span = document.createElement("span");
        if (o.farve) {
            var sw = document.createElement("span");
            sw.className = "farveprove";
            sw.style.backgroundColor = NK.css(o.farve, 1);
            span.appendChild(sw);
        }
        span.appendChild(document.createTextNode(o.svar === undefined || o.svar === null ? "" : String(o.svar)));
        if (o.facit && o.svar && o.svar !== o.facit) {
            var f = document.createElement("span");
            f.className = "facit";
            f.textContent = o.facitTekst || ("Det var " + o.facit + ".");
            span.appendChild(f);
        }
        return span;
    }

    /* ----- Ruden som DOM ------------------------------------------------ */
    function byg(container, ruder, plakat) {
        container.innerHTML = "";
        var nr = 0;
        (ruder || []).forEach(function (r) {
            if (!r) return;
            var div = document.createElement("div");
            div.className = "rude" + (r.fejl ? " fejl" : "") + (r.bred ? " bred" : "");
            if (!r.uden) {
                var m = maal(r);
                var lrd = document.createElement("canvas");
                var dpr = window.devicePixelRatio || 1;
                lrd.width = Math.round(m.b * dpr);
                lrd.height = Math.round(m.h * dpr);
                if (r.alt) lrd.setAttribute("aria-label", r.alt);
                var ctx = lrd.getContext("2d");
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                tegnRude(ctx, r, plakat);
                div.appendChild(lrd);
            }
            var p = document.createElement("p");
            var sp = document.createElement("span");
            sp.className = "nr";
            sp.textContent = String(++nr);
            p.appendChild(sp);
            p.appendChild(document.createTextNode(r.tekst || ""));
            if (r.uden) div.appendChild(p);
            if (r.dom) r.dom(div);
            if (!r.uden) div.appendChild(p);
            container.appendChild(div);
        });
        return nr;
    }

    /* Selve tegningen: udsnittet, scenen, tingene og laget ovenpaa */
    function tegnRude(ctx, r, plakat) {
        var u = r.udsnit, m = maal(r);
        medFroe(r.froe === undefined ? 1 : r.froe, function () {
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, m.b, m.h);
            ctx.clip();
            if (r.ren || !u) {
                tavle(ctx, m);
            } else {
                var s = m.b / u.b;
                ctx.save();
                ctx.scale(s, s);
                ctx.translate(-u.x, -u.y);
                T.tegnBaggrund(ctx, { plakat: plakat || null });
                (r.ting || []).forEach(function (g) { tegnTing(ctx, g, r.tid || 0); });
                if (r.tegn) r.tegn(ctx);
                ctx.restore();
            }
            if (r.oven) r.oven(ctx, punkt(u, m.b), m);
            ctx.restore();
        });
    }

    /* Rudens maal: en bred rude er tre gange saa bred */
    function maal(r) {
        return r && r.bred ? { b: B * BRED, h: H } : { b: B, h: H };
    }

    /* pt(x, y): fra tegnebordets enheder til rudens pixels */
    function punkt(u, b) {
        b = b || B;
        if (!u) return function (x, y) { return { x: x, y: y }; };
        var s = b / u.b;
        return function (x, y) { return { x: (x - u.x) * s, y: (y - u.y) * s }; };
    }

    /* Et udsnit, der lige rummer de ting, der er med. Saa behoever et
       forsoeg ikke at slaa koordinater op i scenen for hver rude. */
    function omkring(ting, margen, forhold) {
        var m = margen === undefined ? 40 : margen;
        var f = forhold || H / B;
        var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        (ting || []).forEach(function (g) {
            if (!g || !g.type) return;
            /* type og anker er allerede i genstandens skala
               (NK.Udstyr.skaleret), saa der ganges ikke med den igen */
            var vx = g.p.x - g.anker.x, vy = g.p.y - g.anker.y;
            x0 = Math.min(x0, vx);
            y0 = Math.min(y0, vy);
            x1 = Math.max(x1, vx + g.type.b);
            y1 = Math.max(y1, vy + g.type.h);
        });
        if (!isFinite(x0)) return { x: 0, y: 0, b: NK.Scene.BREDDE };
        x0 -= m; y0 -= m; x1 += m; y1 += m;
        /* Hoejden foelger rudens forhold: bredden er den, der skal vaere
           stor nok til begge dele, saa intet bliver klippet af */
        var b = Math.max(x1 - x0, (y1 - y0) / f);
        return { x: (x0 + x1) / 2 - b / 2, y: (y0 + y1) / 2 - b * f / 2, b: b };
    }

    /* ----- Et knald, som bord.knald laver det (K7) ----------------------
       En stikflamme ud af aabningen, blinket, to trykboelger, roeg og
       gnister. Tegnes inde i en rudes tegn(), hvor Math.random er saaet.
       Flyttet hertil med uheldsruderne (M37). */
    function knald(ctx, a, styrke) {
        var e = { x: a.x, y: a.y, styrke: styrke, blink: 0.55, stik: 0.8, ringe: [], roeg: [], gnister: [] };
        e.ringe.push({ x: a.x, y: a.y, r: 40 + 70 * styrke, liv: 0.7 });
        if (styrke > 0.6) e.ringe.push({ x: a.x, y: a.y, r: 16 + 30 * styrke, liv: 0.9 });
        var i;
        for (i = 0; i < Math.round(10 + 50 * styrke); i++) {
            var v = Math.random() * Math.PI * 2, d = (0.2 + Math.random() * 0.8) * (30 + 110 * styrke);
            e.gnister.push({ x: a.x + Math.cos(v) * d, y: a.y + 5 + Math.sin(v) * d * 0.8, r: 1 + Math.random() * 1.8, liv: 0.5 + Math.random() * 0.5,
                             farve: "hsl(" + Math.round(25 + Math.random() * 30) + ", 100%, " + Math.round(55 + Math.random() * 20) + "%)" });
        }
        for (i = 0; i < Math.round(3 + 7 * styrke); i++) {
            e.roeg.push({ x: a.x + (Math.random() - 0.5) * 40, y: a.y - Math.random() * 20, r: 6 + Math.random() * 8, liv: 0.8 + Math.random() * 0.4 });
        }
        T.tegnKnald(ctx, e);
    }

    /* ----- Uheldene: én roed rude for hvert (M37) -----------------------
       Stod foer som syv naesten ens kopier i forsoegenes serie.js, og en
       fejl i én af dem var i fire (F106). Ruden laeser kun motorens egne
       ting: bordets haendt (»slags_navn«), hvem der ryddede op
       (bord.opryddet, F41), uheldenes slags og genstandenes art - og
       forsoegets ord:

         TS.uheldsruder(bord, {
             tekster: NK.TEKST.serie,   // uheld, oprydning og alt.uheld
             froe: 20,                  // foerste rudes froe (20)
             figur: 0.78,               // hvor Kemichael staar (0,78 af bredden)
             pyt: { rx: 46, alfa: 0.85 },  // pyttens stoerrelse og daekkeevne
             udenPyt: ["brand"]         // uheld uden noget at toerre op
         })

       Ordene: uheld[slags] er rudens tekst med {glas}; en buret og et
       filter kan have deres egne (uheld[slags + "Buret"], uheld[slags +
       "Filter"]). Efter den kommer oprydningen: oprydning[slags] (det, der
       ikke var en oprydning), ellers laerer, elev eller ingen - med slagsen
       bagpaa, hvis forsoeget har ord for den (laererKnust, elevDampe).

       Arten afgoer, hvad ruden viser:
         et glas        paa bordpladen med pytten ved siden af (et glas i et
                        stativ, der svaevede, laeses som en fejl i tegningen)
         prop           det samme med proppen i luften over glasset (K5)
         dampe          flasken paa sin plads med dampene og et sloer i det
                        flygtige stofs farve (K5)
         brand          glasset paa braenderen med ilden over (K9)
         en buret       i sit stativ med pytten paa flisen og, er hanen
                        aaben, draaberne paa vej ned (K8)
         et filter      i sit filterstativ med pytten paa foden (K9)
         et gasglas     holdt over pytten, dér hvor det var; over flammen,
                        der gik ud; eller i knaldet, der knaekkede det (K7)
       udenPyt: ingen pyt og ingen Kemichael med koekkenrullen.

       OEJEBLIKKET (M40): bordet gemmer det selv, naar uheldet sker
       (bord.oejeblik, samme noegle som haendt; bord.oejeblikAf): hvor
       genstanden var, hvad der var i den, og den pyt, der lige blev lavet.
       Ruden tegner glasset med det indhold og pytten i den farve, pytten
       paa bordet havde - ogsaa naar glasset er toemt eller stillet frem
       paa ny bagefter - og et glas, der opsamler, dér hvor det blev holdt.
       Gassen i oejeblikket giver teksten sine tal: et stofnavn fra
       stoftabellen i kroellede parenteser er det rumfang af den gas, der
       var i glasset (i knaldet, der knaekkede det), i mL.
       Blev der ingen pyt, tegnes ingen. Uden et oejeblik (et forloeb gemt
       foer M40) tegnes glasset, som det er, naar serien aabnes, og en
       tekst med tal, der ikke kan saettes, bliver til alt.uheld. */
    var UHELD_ALT = "Uheldet med {glas}";

    /* Et rumfang i teksten: 30 og ikke 30,0, men 6,3 */
    function mlTal(V) {
        if (Math.abs(V - Math.round(V)) < 0.05) return String(Math.round(V));
        return (Math.round(V * 10) / 10).toFixed(1).replace(".", ",");
    }

    /* Gassen i oejeblikket som tal til teksten, én pr. gas (M40) */
    function gasTal(o) {
        if (!o || !o.gas || !o.gas.n) return null;
        var St = NK.Stof, rum = St.gasrum({ T: o.gas.T, umol: o.gas.n }), tal = {};
        Object.keys(rum.n).forEach(function (s) { tal[s] = mlTal(St.gasMl(rum, s)); });
        return tal;
    }

    /* Kopien faar det indhold, glasset havde i oejeblikket (M40). Uden et
       oejeblik med indhold er kopien, som glasset er nu. */
    function medIndhold(k, o) {
        if (!k || !o || !o.indhold) return k;
        var St = NK.Stof;
        k.indhold = St.lav(o.indhold);
        k.fase2 = o.fase2 ? St.lav(o.fase2) : null;
        k.lag = o.lag ? St.lav(o.lag) : null;
        k.lagBund = !!o.lagBund;
        return k;
    }

    function saetTal(t, v) {
        t = t || "";
        Object.keys(v || {}).forEach(function (k) { t = t.split("{" + k + "}").join(String(v[k])); });
        return t;
    }

    function stort(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : ""; }

    /* Det foerste paa bordet, der kan evnen (braenderen, proppen) */
    function foersteMed(bord, evne) {
        var fundet = null;
        bord.liste.forEach(function (x) { if (!fundet && x.kan && x.kan[evne]) fundet = x; });
        return fundet;
    }

    /* Dampenes farve: det flygtige stof i glasset, ellers tabellens foerste
       flygtige stof (K5) */
    function dampFarve(gg) {
        var St = NK.Stof, fundet = null;
        var o = NK.Beholder.er(gg) && gg.indhold ? NK.Beholder.samlet(gg) : null;
        if (o) Object.keys(o.n || {}).forEach(function (n) {
            var s = St.STOFFER[n];
            if (!fundet && s && s.damp && o.n[n] > 0) fundet = s.damp;
        });
        if (!fundet) Object.keys(St.STOFFER).forEach(function (n) { if (!fundet && St.STOFFER[n].damp) fundet = St.STOFFER[n].damp; });
        return fundet || { r: 190, g: 80, b: 25 };
    }

    function uheldsruder(bord, valg) {
        valg = valg || {};
        var St = NK.Stof, Bh = NK.Beholder;
        var TEK = valg.tekster || {}, U = TEK.uheld || {}, O = TEK.oprydning || {};
        var ALT = (TEK.alt && TEK.alt.uheld) || UHELD_ALT;
        var froe0 = valg.froe === undefined ? 20 : valg.froe;
        var figurX = valg.figur === undefined ? 0.78 : valg.figur;
        var pv = valg.pyt || {}, RX = pv.rx || 46;
        var udenPytListe = valg.udenPyt || [];
        /* Pyttens farve: glassets, som den er - eller daekket, som i de
           nyere forsoeg (pyt.alfa) */
        function pytFarve(f) {
            f = f || St.VAND;
            return pv.alfa === undefined ? f : { r: f.r, g: f.g, b: f.b, a: pv.alfa };
        }
        var ud = [];
        Object.keys(bord.haendt || {}).forEach(function (n) {
            var i = n.indexOf("_");
            if (i < 0) return;
            var slags = n.slice(0, i), navn = n.slice(i + 1);
            var gg = bord.g[navn];
            var kan = (gg && gg.kan) || {};
            var art = kan.buret ? "Buret" : (kan.filter ? "Filter" : "");
            var t = (art && U[slags + art]) || U[slags];
            if (!t || !gg) return;
            /* M40: oejeblikket, som bordet gemte det; o.pyt er null, naar
               der ingen pyt blev */
            var o = (bord.oejeblik && bord.oejeblik[n]) || null;
            var oPyt = o ? (o.pyt ? o.pyt.farve : null) : undefined;
            var bund = NK.Scene.BORD + 6;
            var udenPyt = udenPytListe.indexOf(slags) >= 0;
            var dampe = slags === "dampe";
            var ting, udsnit, pyt = null, mere = null, k;

            if (dampe) {
                /* Dampene kom fra der, hvor flasken stod */
                k = medIndhold(kopi(gg, { x: gg.hjem.x, y: gg.hjem.y }), o);
                ting = [k];
                udsnit = omkring(ting, 90);
                var damp = dampFarve(k);
                mere = function (ctx) {
                    /* Dampene stiger op af flasken og breder sig; Math.random
                       er saaet pr. rude, saa ruden ser ens ud hver gang */
                    var a = Bh.aabning(k);
                    ctx.save();
                    for (var j = 0; j < 16; j++) {
                        var h = j / 16;
                        ctx.globalAlpha = 0.34 * (1 - h * 0.6);
                        ctx.fillStyle = NK.css(damp, 1);
                        ctx.beginPath();
                        ctx.arc(a.x + (Math.random() - 0.5) * 30 * (0.4 + h * 3), a.y - 8 - h * 120, 6 + h * 16, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.restore();
                    T.tegnTaage(ctx, 0.8, damp);
                };
            } else if (slags === "brand" && gg.paa && gg.paa.kan && gg.paa.kan.flamme) {
                /* Glasset paa braenderen med ilden over (K9) */
                var br = kopi(gg.paa);
                br.taendt = true;
                ting = [br, medIndhold(kopi(gg), o)];
                var ild = Bh.aabning(gg);
                /* Plads til flammerne over glasset */
                udsnit = omkring(ting, 95);
                udsnit.y -= 40;
                mere = function (ctx) { T.tegnIld(ctx, ild.x, ild.y + 2, 1, 0.4); };
            } else if (udenPyt) {
                ting = [medIndhold(kopi(gg), o)];
                udsnit = omkring(ting, 60);
            } else if (kan.opsamler) {
                var g = gasglasUheld(bord, gg, slags, o || {});
                ting = g.ting; udsnit = g.udsnit; mere = g.mere;
                if (g.pytX !== undefined) pyt = { x: g.pytX, y: NK.Scene.BORD, rx: RX, farve: pytFarve(oPyt || St.VAND) };
            } else if (kan.buret) {
                /* Buretten i sit stativ: det loeb ned paa flisen, fra spidsen
                   eller over toppen (K8) */
                var bu = medIndhold(kopi(gg), o);
                bu.lag = null;
                bu.taendt = slags === "spild";
                bu.stroemTil = null;
                var hj = { x: bu.p.x - bu.anker.x, y: bu.p.y - bu.anker.y };
                var fl = NK.tilVerden(bu.p, bu.anker, bu.type.spids.x, bu.type.flise.y);
                var fb = oPyt === undefined ? (St.farve(Bh.samlet(bu), 0.3) || St.VAND) : oPyt;
                ting = [bu];
                if (fb) pyt = { x: fl.x, y: fl.y, rx: RX, farve: pytFarve(fb) };
                fb = fb || St.VAND;
                udsnit = slags === "overloeb" ? { x: hj.x - 110, y: hj.y - 14, b: 580 } : { x: hj.x - 40, y: hj.y + 170, b: 300 };
                if (slags === "spild") mere = function (ctx) {
                    var sp = NK.tilVerden(bu.p, bu.anker, bu.type.spids.x, bu.type.spids.y);
                    T.tegnDraaber(ctx, [0.3, 0.7].map(function (f) { return { x: sp.x, y: NK.lerp(sp.y + 4, fl.y - 4, f), rad: 2.2, liv: 1, farve: { r: fb.r, g: fb.g, b: fb.b, a: 1 } }; }));
                };
            } else if (kan.filter && bord.filterstativ && bord.filterstativ(gg)) {
                /* Filteret staar fast i sit stativ: pytten er paa foden (K9) */
                var tr = kopi(gg);
                tr.indhold = St.lav({ V: 0, T: 20 });
                tr.lag = null; tr.fase2 = null;
                ting = [kopi(bord.filterstativ(gg)), tr];
                var fod = bord.filterFod(gg);
                var ff = oPyt === undefined ? St.VAND : oPyt;
                if (ff) pyt = { x: fod.x, y: fod.y, rx: 26, farve: pytFarve(ff) };
                udsnit = omkring(ting, 30);
            } else {
                /* Glasset stilles paa bordpladen i ruden. Paa bordet kan det
                   staa i et stativ, men stativet er ikke med i udsnittet, og
                   et glas, der svaever, laeses som en fejl i tegningen. type
                   og anker er allerede i glassets skala (S31) */
                k = medIndhold(kopi(gg, { x: gg.p.x, y: bund - gg.type.h + gg.anker.y }), o);
                ting = [k];
                udsnit = omkring(ting, 70);
                var f = oPyt === undefined ? (Bh.er(gg) ? Bh.farve(gg) : null) : oPyt;
                if (oPyt !== null) pyt = { x: gg.p.x + 30, y: bund, rx: RX, farve: pytFarve(f) };
                /* Proppen i luften over glasset, paa vej ud i en bue (K5) */
                if (slags === "prop") mere = function (ctx) {
                    var pr = foersteMed(bord, "prop");
                    if (pr && pr.type.sprite) {
                        NK.Sprites.tegnPositur(ctx, pr.type.sprite, { x: k.p.x + 22, y: k.p.y - 38, v: 0.9 }, pr.anker, undefined, pr.skala);
                    }
                };
            }

            /* F41: hvem ryddede op? Kun hvis Kemichael greb ind, siger ruden
               det - og saa staar han i den med koekkenrullen eller kosten,
               eller raekker op til udsugningens kontakt */
            var hvem = bord.opryddet && bord.opryddet[n];
            var laerer = hvem === "laerer" && !udenPyt && NK.Kemichael && NK.Kemichael.tegneserieFigur;
            var S = stort(slags);
            var efter = O[slags] || (hvem === "laerer" ? (O["laerer" + S] || O.laerer) :
                (hvem === "elev" ? (O["elev" + S] || O.elev) : (O["ingen" + S] || O.ingen)));
            var tekst = saetTal(t, gasTal(o)).replace("{glas}", gg.titel || navn);
            /* Tal, der ikke kan saettes (intet oejeblik): saa siger ruden kun,
               hvad der skete med hvad */
            if (/\{[^}]*\}/.test(tekst)) tekst = saetTal(ALT, { glas: gg.titel || navn });
            ud.push({
                tekst: tekst + (efter ? " " + efter : ""),
                fejl: true,
                froe: froe0 + ud.length,
                udsnit: udsnit,
                ting: ting,
                tegn: function (ctx) {
                    if (pyt) T.tegnPyt(ctx, { x: pyt.x, y: pyt.y, rx: pyt.rx, vaad: 1, farve: pyt.farve });
                    if (mere) mere(ctx);
                },
                oven: laerer ? function (ctx) {
                    NK.Kemichael.tegneserieFigur(ctx, dampe ? {
                        x: B * figurX, gulv: H - 18, skala: 0.42, arm: -0.55,
                        udtryk: { vrede: 0.9, humoer: -0.8, roed: 0.35 }
                    } : {
                        x: B * figurX, gulv: H - 18, skala: 0.42, arm: 2.05,
                        udtryk: { vrede: 0.9, humoer: -0.8, roed: 0.2, lukket: 1 },
                        haand: function (c, hd) {
                            /* F106: kosten er kun en sprite og ingen udstyrstype
                               (NK.Udstyr.type("kost") kaster). Grebet og vinklen er
                               dem, laerer.js bruger */
                            if (slags === "knust") {
                                NK.Sprites.tegnPositur(c, "kost", { x: hd.x, y: hd.y, v: -0.76 }, { x: 120, y: 17 });
                                return;
                            }
                            NK.Sprites.tegnPositur(c, "koekkenrulle", { x: hd.x + 6, y: hd.y + 8, v: 0.2 },
                                (NK.Udstyr.type("koekkenrulle") && NK.Udstyr.type("koekkenrulle").anker) || { x: 0, y: 0 });
                        }
                    });
                } : undefined,
                alt: saetTal(ALT, { glas: gg.titel || navn })
            });
        });
        return ud;
    }

    /* Et glas, der opsamler gas (K7): det holdes over pytten, dér hvor det
       var (oejeblik.hvor), fuldt af luft; over flammen, der gik ud; eller
       i knaldet, der knaekkede det, med skaarene i luften og paa bordet */
    function gasglasUheld(bord, gg, slags, m) {
        var St = NK.Stof, bund = NK.Scene.BORD;
        var br = foersteMed(bord, "flamme");
        function flamme() {
            return { x: br.p.x - br.anker.x + br.type.flammePunkt.x, y: br.p.y - br.anker.y + br.type.flammePunkt.y };
        }
        function braender(taendt) {
            var k = kopi(br);
            if (k) k.taendt = !!taendt;
            return k;
        }
        /* Glasset uden vand, fuldt af luft */
        function medLuft(p) {
            var k = kopi(gg, p);
            var rum = St.gasrum({ T: NK.Beholder.TEMP.stue });
            St.gasTil(rum, "luft", gg.type.maks);
            k.gasrum = St.gasrum({ T: NK.Beholder.TEMP.stue, umol: rum.n });
            k.vand = 0;
            k.dug = 0;
            return k;
        }
        /* Aabningen: glasset staar paa hovedet */
        function aabning(k) { return NK.tilVerden(k.p, k.anker, k.type.b / 2, k.type.h); }
        var ud = {}, kasse = null;
        if (slags === "knust") {
            var fk = flamme(), ak = { x: fk.x, y: fk.y - 26 };
            ud.ting = [braender(true)];
            kasse = { p: { x: fk.x - 70, y: ak.y - 150 }, anker: { x: 0, y: 0 }, type: { b: 140, h: bund - ak.y + 150 } };
            ud.mere = function (ctx) {
                knald(ctx, ak, 1);
                var sk = [], j;
                for (j = 0; j < 22; j++) {
                    var luft = j < 12, vv = Math.random() * Math.PI * 2, dd = 10 + Math.random() * 70;
                    var pts = [], nn = Math.random() < 0.5 ? 3 : 4, rr = 3 + Math.random() * 6;
                    for (var q = 0; q < nn; q++) {
                        var aq = q / nn * Math.PI * 2 + (Math.random() - 0.5) * 0.8, rq = rr * (0.5 + Math.random() * 0.5);
                        pts.push({ x: Math.cos(aq) * rq, y: Math.sin(aq) * rq });
                    }
                    sk.push({ x: ak.x + (luft ? Math.cos(vv) * dd : (Math.random() - 0.5) * 120),
                              y: luft ? ak.y - 60 - Math.abs(Math.sin(vv)) * dd : bund + 2 - Math.random() * 4,
                              a: Math.random() * 6.28, pts: pts, alfa: 1 });
                }
                T.tegnSkaar(ctx, sk);
            };
        } else if (slags === "slukket") {
            var f = flamme();
            var g1 = medLuft({ x: f.x, y: f.y - 40, v: 0 });
            ud.ting = [braender(false), g1];
            ud.pytX = f.x;
            ud.mere = function (ctx) {
                var d = [];
                for (var j = 0; j < 10; j++) {
                    d.push({ x: f.x + (Math.random() - 0.5) * 30, y: f.y - Math.random() * 30, rad: 5 + Math.random() * 6, liv: 1 });
                }
                T.tegnDampe(ctx, d);
            };
        } else {
            /* Glasset holdes lige over pytten, dér hvor det var, saa ruden
               kan vise baade glasset og bordet */
            var x = m.hvor ? m.hvor.x : gg.hjem.x;
            var g2 = medLuft({ x: x, y: bund - 46 - (gg.type.h - gg.anker.y), v: 0 });
            ud.ting = [g2];
            ud.pytX = x;
            kasse = { p: { x: x - 46, y: bund - 4 }, anker: { x: 0, y: 0 }, type: { b: 92, h: 14 } };
            ud.mere = function (ctx) {
                /* Draaberne fra aabningen ned mod pytten */
                var a = aabning(g2);
                ctx.save();
                ctx.fillStyle = NK.css({ r: St.VAND.r, g: St.VAND.g, b: St.VAND.b, a: 0.8 });
                for (var j = 0; j < 12; j++) {
                    ctx.beginPath();
                    ctx.arc(a.x + (Math.random() - 0.5) * 10, a.y + 4 + Math.random() * (bund - a.y - 4), 1.3 + Math.random() * 1.1, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            };
        }
        ud.udsnit = omkring(kasse ? ud.ting.concat([kasse]) : ud.ting, kasse ? 56 : 70);
        return ud;
    }

    /* ----- Serien: laasen, knappen og overlayet ------------------------- */
    function Serie(valg, side) {
        this.valg = valg || {};
        this.side = side || null;
        this.ord = {};
        this.antal = 0;
        this.saetIndhold(this.valg.indhold);
        var mig = this;
        if (el("serieknap")) el("serieknap").addEventListener("click", function () { mig.klik(); });
        if (el("serie-luk")) el("serie-luk").addEventListener("click", function () { mig.luk(); });
        this.opdaterLaas();
    }

    var S = Serie.prototype;

    S.saetIndhold = function (indhold) {
        indhold = indhold || {};
        this.ord = {
            titel: indhold.titel || ORD.titel,
            laast: indhold.laast || ORD.laast,
            klar: indhold.klar || ORD.klar
        };
        if (el("serie-titel")) NK.saetTekst("serie-titel", this.ord.titel);
    };

    /* Kravet er et vilkaar over verden, som quizzens: det proeves, hver
       gang panelet opdateres, saa serien aabner af sig selv. */
    S.laast = function () {
        var krav = this.valg.krav;
        if (krav === undefined || krav === null) return false;
        if (!NK.Vilkaar) return false;
        var bord = this.side && this.side.bord ? this.side.bord() : null;
        return !NK.Vilkaar.opfyldt(krav, bord, NK.Forloeb && NK.Forloeb.nu);
    };

    S.opdaterLaas = function () {
        var laast = this.laast();
        var knap = el("serieknap");
        if (knap) {
            knap.classList.toggle("laast", laast);
            knap.setAttribute("aria-disabled", laast ? "true" : "false");
            knap.title = laast ? this.ord.laast : this.ord.klar;
        }
        if (el("serie-laast")) NK.saetTekst("serie-laast", laast ? this.ord.laast : this.ord.klar);
        if (laast && this.aaben()) this.luk();
    };

    /* Knappen og tasten G gaar herigennem: er serien laast, siger den
       hvorfor i stedet for ingenting. aabn() selv aabner eller lader
       vaere og bruges af selvtesten. */
    S.klik = function () {
        if (this.laast()) {
            if (this.side && this.side.besked) this.side.besked(this.ord.laast, "hint");
            return false;
        }
        return this.aabn();
    };

    /* Overlayet er det, der siger, om serien staar aaben - ikke et flag
       her. Esc lukker ethvert overlay uden at spoerge os foerst. */
    S.aaben = function () {
        return !!(el("serie") && el("serie").classList.contains("vis"));
    };

    S.ruder = function () {
        var bord = this.side && this.side.bord ? this.side.bord() : NK.bord;
        var liste = this.valg.ruder ? this.valg.ruder(bord, NK.Tegneserie) : [];
        return liste.filter(function (r) { return !!r; });
    };

    S.aabn = function () {
        if (this.laast()) return false;
        var container = el("serie-ruder");
        if (!container) return false;
        var bord = this.side && this.side.bord ? this.side.bord() : NK.bord;
        var pl = bord && bord.plakat ? { x: bord.plakat.x, y: bord.plakat.y, regel: 0 } : null;
        this.antal = byg(container, this.ruder(), pl);
        NK.saetTekst("serie-tekst", this.ord.klar);
        if (el("serie")) el("serie").classList.add("vis");
        return true;
    };

    S.luk = function () {
        if (el("serie")) el("serie").classList.remove("vis");
    };

    S.nulstil = function () {
        this.luk();
        this.antal = 0;
        if (el("serie-ruder")) el("serie-ruder").innerHTML = "";
        this.opdaterLaas();
    };

    NK.Tegneserie = {
        Serie: Serie,
        lav: function (valg, side) { return new Serie(valg, side); },
        /* Maalene, saa et forsoeg kan regne i rudens pixels */
        B: B, H: H, BRED: BRED,
        maal: maal,
        /* Oejebliksbilledet */
        kopi: kopi,
        gem: gem,
        paaRaekke: paaRaekke,
        omkring: omkring,
        /* Tegningen */
        byg: byg,
        tegnRude: tegnRude,
        tegnTing: tegnTing,
        punkt: punkt,
        medFroe: medFroe,
        /* Laget ovenpaa */
        etiket: etiket,
        pil: pil,
        lup: lup,
        tavle: tavle,
        soejle: soejle,
        /* Skemaet */
        tabel: tabel,
        svarCelle: svarCelle,
        /* M37: uheldene og knaldet */
        uheldsruder: uheldsruder,
        knald: knald
    };
}());
