/* =====================================================================
   side.js - den faelles skal om et laboratorieforsoeg

   Alt det, der er ens paa hver eneste side: tegneloekken, aflaesningen
   af det valgte glas, zoomboblen i panelet, beskeden paa scenen,
   lydknappen, introen, rundvisningen, tastaturet og Start forfra.
   Foer denne fil havde hvert forsoeg sin egen app.js, og de var 92 %
   identiske.

   Et forsoeg starter sin side med:

     NK.Side.start({
         navn: "sb24",                  // noegle til localStorage
         opstilling: NK.OPSTILLING,     // ét bord
         valg: NK.BORD_VALG
     });

   eller, for flere rum (se rum.js):

     NK.Side.start({ navn: "spillet", plan: NK.RUM_PLAN });

   Panelet bygges af HTML. Side.js binder kun det, der faktisk findes
   paa siden, saa et forsoeg tager de kort med, det vil have:

     #scene-laerred   lærredet med bordet          (kraeves)
     #scenebesked     linjen, der kommer og gaar
     #boble-laerred   zoomboblen i panelet
     #glas-titel #glas-volumen #glas-tom #glas-indhold #glas-temp
                      (ligger #glas-indhold i en <details class="fold">,
                      skjules folden sammen med tabellen)
     #glas-fare       faremaerkerne paa det valgte glas i stor stoerrelse
                      med navn (F74), saa de kan laeses, selv om de er
                      smaa paa etiketten
     #rumknapper      knapper til rummene          (kun med plan); en knap
                      til et laast rum har klassen laast (P9)
     #holdermenu      bygges af side.js selv under laerredet, naar planen
                      har en holder (P10, rum.js); ingen markup, og en
                      side uden holder faar ingen
     #forfraknap #lydknap #hjaelpknap #introknap
     #foldknap        folder hoejre panel vaek og frem igen (M32); knappen
                      staar foer <h1> i .top, har aria-controls="panel", og
                      panelet er <aside class="panel" id="panel">. Tasten P
     #tavsknap        mundkurven: faar Kemichael til at tie og lukker ham
                      op igen (M33), ved siden af #lydknap. Tasten L
     #intro #intro-start #intro-rundvisning
     #teori #teori-indhold #teori-luk   teoriboksen; aabnes med
                      #teoriknap, #teori-aabn eller tasten T
     #tilskuere-linje #tilskuere-vis #tilskuere-navne
                      et flueben, der viser tilskuerionerne (bordets
                      valg.tilskuere); linjen vises kun, naar det valgte
                      glas har nogen. Navnene er knapper, der loefter en
                      ion op (F27)
     #replik-liste #replik-ingen (og evt. #replik-kort #replik-antal
                      #replik-sidst #replik-fold)
                      det, der er sagt i taleboblen, et varigt sted
                      (S13): forloebets replikker altid, Kemichaels egne
                      scener (uheld, vasken) hvis valg.historik naevner
                      dem, smaasnak aldrig. F56: listen kan staa i en
                      fane under noterne i stedet for i et kort
     #uheld-liste #uheld-ingen #noter-uheld
                      uheldene, én linje hver (»Uheld 1: Glas 3 væltede«,
                      bord.uheldListe), og taelleren i noternes hjoerne
     #rystknap        »Ryst glasset«: holdes nede (eller tasten R) og
                      ryster det valgte glas uden at spilde (S16); vises
                      kun, naar det valgte glas kan rystes. M26: knappen
                      staar i overskriftens linje i #glas-kort, til hoejre
                      for #glas-titel og foer #glas-volumen
     #serieknap       tegneserien, som en knap i TOPBAREN med en haengelaas,
                      indtil kravet er opfyldt (M23, laboratoriet/js/tegneserie.js)
     #tilquiz         »Gaa til quiz« nederst i forloebskortet: aabner
                      quizzen uden om dens krav (M24). Knappen skjules paa
                      en side uden quiz
     #logbog-tekst #logbog-noter #logbog-ryd
     #noterknap #noter #noter-luk #noter-lukknap
                      noterne (logbogen) foldet ud fra toplinjen: knappen
                      og tasten N viser og skjuler #noter, Esc, krydset
                      #noter-luk og knappen #noter-lukknap lukker. Ryd
                      (skraldespanden) sletter foerst ved andet klik (F37)
     #noter-faner #fane-sket #fane-egne #noter-sket #noter-egne
                      noternes to faner (F56): »Uheld og replikker« er
                      den, noterne aabner med; »Mine noter« har
                      skrivefeltet. Skraldespanden ses kun i »Mine noter«
     table.maaleskema form.regnefelt #guide #guideknap
                      elevens egne tal, svaret, der regnes af dem, og
                      beregningsguiden (M12, laboratoriet/js/regning.js)

   Kroge, som forsoeget kan saette i valg:
     vedAendring(grund)     noget aendrede sig paa bordet
     vedBesked(tekst, slags)
     vedHaendelse(type, data)
     vedKlik(navn)          et klik paa en genstand, foer bordet faar det;
                            returnér true, hvis forsoeget tog det (K9: at
                            spise af posen, naar chipsene er afvejet)
   Forloebets replikker ({ sig } i en konsekvens, eller et trins sig) gaar
   gennem side.sig: til bordets laerer, hvis der er en, ellers som besked.
   Har forsoegets tekst.js en noegle "kemichael", er det forsoegets eget
   katalog af replikker (M18): side.js giver det videre til
   NK.Kemichael.katalog, saa hans smaasnak ogsaa handler om dette forsoeg.
     vedSkift(rum, forrige) man kom ind i et nyt rum
     tast(e)                returnér true, hvis tasten blev brugt
     efterStart(side)       kaldes, naar alt er bygget
     panel(side)            tegn forsoegets egne felter i panelet
     dele                   dele af ét bord (M39): data, som dele.js
                            laeser - delene, tasterne, laasen, pilen og
                            tekster. Siden faar side.dele (og NK.dele);
                            knapperne binder sig med data-del, og det, der
                            kun hoerer til én del, har data-kun-del. Et
                            forsoeg med dele saetter ikke selv
                            forloeb.vedFlag - side.js giver flagene videre

   NK.Side.nu er siden, saa selvtest og konsol kan pille ved den.

   ----- Gemningen (M6) ---------------------------------------------------
   Har siden et forloeb, gemmes HISTORIEN i localStorage under
   »nk-<navn>-forloeb«, og den hentes, naar siden aabnes igen: trinnene,
   udloeserne, flagene og journalerne (forloeb.js), uheldene og det, der
   er sagt (»Sagt i laboratoriet«) - og de dataholdere, forsoeget selv
   naevner i valg.historie, fx tegneseriens oejeblikke:

     historie: { oejeblikke: NK.SERIE.OEJEBLIKKE }

   En dataholder er et almindeligt objekt af tal og tekst; det skrives som
   JSON og fyldes igen paa stedet, saa den, der holder fast i det, ser det
   hentede. BORDENE gemmes ikke: de bygges op fra opstillingen, saa et
   trin, der var gjort, staar som gjort, mens glassene er tomme igen.
   Der gemmes, hver gang historien har aendret sig (proevet fire gange i
   sekundet sammen med forloebet), og naar siden lukkes. Start forfra
   sletter det gemte. Er der hentet noget, siger scenen det.
   En proeve aabner siden med ?proeve: saa gemmes der under en noegle for
   sig (»…-forloeb-proeve«), og intet hentes - en proeve maa hverken arve
   elevens forloeb eller skrive over det. Med ?proeve=hent hentes der fra
   proevens egen noegle; det er dén, der viser, at en genindlaesning
   virker.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var St = NK.Stof;
    var B = NK.Beholder;

    function tal(x, dec) {
        return x.toFixed(dec === undefined ? 1 : dec).replace(".", ",");
    }

    function stor(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

    /* F75: kortenes overskrifter staar med store bogstaver (grund.css), men
       en formel maa ikke: Pb(NO₃)₂ er ikke PB(NO₃)₂, og pH er ikke PH. Et
       ord, der ligner en formel - to store bogstaver, et stort inde i ordet,
       et saenket tal, en ladning eller en parentes - faar sin egen span med
       klassen formel, som ikke skrives med store bogstaver.

       F92: et NAVN med oxidationstrin i parentes er ikke en formel, selv om
       det har baade store bogstaver og en parentes i sig - »bly(II)nitrat«,
       »jern(III)nitrat«, »kobber(II)sulfat«. Stod de i en overskrift, blev
       de staaende med smaat midt i en linje med store. Det, der kendetegner
       en formel, er, at den er bygget af grundstofsymboler: et symbol er ét
       stort bogstav og hoejst ét lille (Pb, Na, Cu), saa TO SMAA BOGSTAVER
       I TRAEK betyder, at ordet er et ord og ikke en formel. */
    function erFormel(ord) {
        if (/[a-z]{2}/.test(ord)) return false;
        return /[A-Z].*[A-Z]|[a-z][A-Z]|[\u2080-\u2089\u2070-\u2079\u207A\u207B]|\(/.test(ord);
    }
    /* M26: ET GLAS' OVERSKRIFT ER DETS TYPE OG NAVN, ALDRIG DETS INDHOLD.
       Overskriften over det valgte glas er glassets eget navn - »Måleglas«,
       »Kolben«, »Glas 3« - eller det, der staar skrevet PAA det, altsaa
       etiketten: »Flasken med KI«, »Dråbeflasken med AgNO₃«. Den maa
       derimod aldrig naevne en maengde eller det, der tilfaeldigvis er i
       glasset lige nu: »Måleglasset med 100 mL vand« bliver forkert i det
       oejeblik, eleven haelder det ud, og den har i forvejen sagt eleven,
       hvad hun selv skulle aflaese. Indholdet staar under overskriften, og
       det er dér, det hoerer hjemme. Reglen gaelder titel-feltet i alle
       opstillinger. */
    function saetTitel(id, tekst) {
        var el = NK.el(id);
        if (!el || el.dataset.tekst === tekst) return;
        el.dataset.tekst = tekst;
        el.textContent = "";
        tekst.split(/(\s+)/).forEach(function (ord) {
            var ren = ord.replace(/[,.;:]+$/, "");
            if (ren && erFormel(ren)) {
                var sp = document.createElement("span");
                sp.className = "formel";
                sp.textContent = ren;
                el.appendChild(sp);
                if (ren !== ord) el.appendChild(document.createTextNode(ord.slice(ren.length)));
            } else if (ord) el.appendChild(document.createTextNode(ord));
        });
    }

    /* F103: hvad der staar i et glas uden stofraekker. En flaske med hexan
       har intet i vandfasen - oploesningsmidlet ER gg.fase2 (M14) - saa
       »Kun vand.« var forkert om den. Faserne spoerges hver for sig, og
       oploesningsmidlets navn tages fra stoftabellen. Er der begge, er det
       ikke »kun« noget. Et glas uden en anden fase siger det samme som foer. */
    function kunTekst(c) {
        var lag = B.faser(c).filter(function (f) { return f.V > 0.05; });
        var org = lag.filter(function (f) { return !!f.sol; })[0];
        if (!org) return "Kun vand.";
        var s = St.STOFFER && St.STOFFER[org.sol];
        var navn = (s && s.dansk) || org.sol;
        return lag.length > 1 ? "Vand og " + navn + " i to lag." : "Kun " + navn + ".";
    }

    /* localStorage fejler paa file:// og i privat browsing */
    function gemt(noegle, vaerdi) {
        try {
            if (vaerdi === undefined) return window.localStorage.getItem(noegle);
            window.localStorage.setItem(noegle, vaerdi);
        } catch (fejl) { /* saa husker den ingenting, og det er i orden */ }
        return null;
    }

    var Side = function (valg) {
        this.valg = valg || {};
        this.navn = this.valg.navn || "forsoeg";
        this.beskedUr = null;
        this.sidsteTid = 0;
        this.sidsteSignatur = "";
    };

    var P = Side.prototype;

    /* ----- Bordet, uanset om det er ét bord eller flere rum ---------------- */
    P.bord = function () { return this.rum ? this.rum.aktiv() : this.etBord; };
    P.verden = function () { return this.rum || this.etBord; };
    P.uheld = function () { return this.rum ? this.rum.antalUheld() : this.etBord.antalUheld; };
    /* F56: alle uheld, i den raekkefoelge de skete (i et rum-spil fra alle rum) */
    P.uheldListe = function () {
        if (!this.rum) return this.etBord.uheldListe || [];
        var ud = [];
        this.rum.rum.forEach(function (r) { ud = ud.concat(r.bord.uheldListe || []); });
        return ud;
    };

    /* ----- Aflaesningen af det valgte glas --------------------------------- */
    P.opdaterPanel = function () {
        /* K10: overskriften, naar intet er valgt, er den, markup'en har
           (»Den valgte dråbe« i sc2.5) - de andre sider siger »Det valgte
           glas« i forvejen */
        if (this.tomTitel === undefined) {
            var tt = NK.el("glas-titel");
            this.tomTitel = tt && tt.textContent ? tt.textContent : "Det valgte glas";
        }
        /* Quizzen og tegneserien aabner af sig selv, naar deres krav er
           opfyldt */
        if (this.quiz) this.quiz.opdaterLaas();
        if (this.serie) this.serie.opdaterLaas();
        /* M12: maaleskemaet, regnefeltet og guiden */
        if (this.regning) this.regning.vis();
        /* K10: skemaet paa plastlommen og reaktionsskemaet */
        if (this.lommeskema) this.lommeskema.vis();
        if (this.reaktionsskema) this.reaktionsskema.vis();
        /* K10, tredje session: opgaven om tungtopløselige salte */
        if (this.saltopgave) this.saltopgave.vis();
        var b = this.bord();
        var c = b.valgtBeholder();
        var tabel = NK.el("glas-indhold");
        var fold = tabel && tabel.closest ? tabel.closest("details") : null;
        var boble = NK.el("boble-laerred");
        this.visUheld();
        if (boble) boble.hidden = !c;

        var linje = NK.el("tilskuere-linje");
        /* K7: et glas, der opsamler gas (et maaleglas paa hovedet), har
           ingen vaeske at vise - panelet viser gassen i det */
        var gs = !c && b.valgtOpsamler ? b.valgtOpsamler() : null;
        if (gs) { this.visGas(b, gs); return; }
        if (!c) {
            if (linje) linje.hidden = true;
            if (NK.el("rystknap")) NK.el("rystknap").hidden = true;
            saetTitel("glas-titel", this.tomTitel);
            if (NK.el("glas-volumen")) NK.saetTekst("glas-volumen", "");
            if (NK.el("glas-tom")) {
                NK.el("glas-tom").hidden = false;
                if (this.valg.tomTekst) NK.saetTekst("glas-tom", this.valg.tomTekst);
            }
            if (tabel) tabel.hidden = true;
            if (fold) fold.hidden = true;
            if (NK.el("glas-temp")) NK.el("glas-temp").hidden = true;
            if (NK.el("glas-forurenet")) NK.el("glas-forurenet").hidden = true;
            this.visFare(null);
            if (this.valg.panel) this.valg.panel(this);
            this.visGraf();
            this.sidsteSignatur = this.signatur();
            return;
        }

        var o = B.samlet(c);
        if (NK.el("rystknap")) NK.el("rystknap").hidden = !(b.kanRystes && b.kanRystes(c));
        saetTitel("glas-titel", stor(c.overskrift || c.titel));
        /* K8: buretten skriver ikke sit rumfang - det er det, eleven skal
           aflaese (skjulRumfang paa typen) */
        if (NK.el("glas-volumen")) NK.saetTekst("glas-volumen", c.type.skjulRumfang ? "" : tal(B.volumen(c)) + " mL");

        /* Tabellen viser det, der er nok af til at ses (som boblen), med
           den stoerste koncentration foerst og fast stof til sidst. Er der
           mere end tre slags ioner, staar tilskuerionerne for sig nederst
           og kun, naar fluebenet er sat; med én til tre hoerer de med. */
        var ind = this.indhold(b, o), tilskuere = ind.tilskuere;
        var ogsaaLoeftede = b.tilskuereI ? b.tilskuereI(o, true) : tilskuere;
        if (linje) {
            linje.hidden = !ogsaaLoeftede.length;
            if (NK.el("tilskuere-navne")) this.tilskuerNavne(ogsaaLoeftede, b.loeftede || []);
            if (NK.el("tilskuere-vis")) NK.el("tilskuere-vis").checked = !!b.visTilskuere;
        }
        var raekker = ind.raekker, ekstra = ind.ekstra;

        var tom = NK.el("glas-tom");
        if (tom) {
            if (!raekker.length && tilskuere.length) { NK.saetTekst("glas-tom", "Kun tilskuerioner."); tom.hidden = false; }
            else if (!raekker.length && B.volumen(c) > 0.05) { NK.saetTekst("glas-tom", kunTekst(c)); tom.hidden = false; }
            else if (!raekker.length) { NK.saetTekst("glas-tom", "Tomt."); tom.hidden = false; }
            else tom.hidden = true;
        }

        if (tabel) {
            tabel.innerHTML = "";
            var raekke = function (rk) {
                var tr = document.createElement("tr");
                if (rk.fast) tr.className = "fast";
                var th = document.createElement("th");
                th.textContent = rk.formel;
                var td = document.createElement("td");
                td.textContent = rk.vaerdi;
                var te = document.createElement("td");
                te.className = "enhed";
                te.textContent = rk.enhed;
                tr.appendChild(th); tr.appendChild(td); tr.appendChild(te);
                tabel.appendChild(tr);
            };
            raekker.forEach(raekke);
            if (ekstra.length) {
                var tr = document.createElement("tr");
                tr.className = "kategori";
                var th = document.createElement("th");
                th.colSpan = 3;
                th.textContent = (this.valg.tekster && this.valg.tekster["tilskuere-overskrift"]) || "Tilskuerioner";
                tr.appendChild(th);
                tabel.appendChild(tr);
                ekstra.forEach(raekke);
            }
            tabel.hidden = !(raekker.length || ekstra.length);
            if (fold) fold.hidden = tabel.hidden;
        }

        var temp = NK.el("glas-temp");
        if (temp) {
            temp.hidden = B.volumen(c) < 0.05;
            var ph = B.pH(c);
            temp.textContent = "Temperatur: " + NK.Tegning.temperaturTekst(o.T) +
                (c.koger ? " (koger)" : "") + (ph === null ? "" : " · pH " + tal(ph, 1));
        }
        /* F55: et forurenet pulverglas siger det, og med hvad */
        var fu = NK.el("glas-forurenet"), fuTekst = b.forureningTekst ? b.forureningTekst(c) : null;
        if (fu) { fu.hidden = !fuTekst; fu.textContent = fuTekst || ""; }
        this.visFare(B.volumen(c) > 0.05 || St.fastIalt(o) > 0.5 ? St.faremaerker(o) : null);

        if (this.valg.panel) this.valg.panel(this);
        this.visGraf();
        this.sidsteSignatur = this.signatur();
    };

    /* K7: det valgte glas opsamler gas. Overskriften er glassets, rumfanget
       er gassens, og tabellen har én linje pr. gas i mL - det, stregerne
       paa glasset viser. Faremaerkerne er gassernes. */
    P.visGas = function (b, gg) {
        var tabel = NK.el("glas-indhold");
        var fold = tabel && tabel.closest ? tabel.closest("details") : null;
        var linje = NK.el("tilskuere-linje");
        if (linje) linje.hidden = true;
        if (NK.el("rystknap")) NK.el("rystknap").hidden = true;
        saetTitel("glas-titel", stor(gg.overskrift || gg.titel));
        var V = St.gasMl(gg.gasrum), vand = gg.vand || 0;
        if (NK.el("glas-volumen")) NK.saetTekst("glas-volumen", tal(V, 0) + " mL gas");
        var raekker = Object.keys(gg.gasrum.n).map(function (n) {
            return { navn: n, mL: St.gasMl(gg.gasrum, n) };
        }).filter(function (x) { return x.mL >= 0.05; }).sort(function (a, c2) { return c2.mL - a.mL; });
        var tom = NK.el("glas-tom");
        if (tom) {
            tom.hidden = false;
            NK.saetTekst("glas-tom", V < 0.05 ? (vand > 0.05 ? "Fyldt med vand." : "Tomt.") : (vand > 0.5 ? "Gas øverst og vand under." : "Fyldt med gas."));
        }
        if (tabel) {
            tabel.innerHTML = "";
            raekker.forEach(function (x) {
                var tr = document.createElement("tr");
                var th = document.createElement("th");
                th.textContent = St.stof(x.navn).formel;
                var td = document.createElement("td");
                td.textContent = tal(x.mL, 1);
                var te = document.createElement("td");
                te.className = "enhed";
                te.textContent = "mL";
                tr.appendChild(th); tr.appendChild(td); tr.appendChild(te);
                tabel.appendChild(tr);
            });
            tabel.hidden = !raekker.length;
            if (fold) fold.hidden = tabel.hidden;
        }
        if (NK.el("glas-temp")) NK.el("glas-temp").hidden = true;
        if (NK.el("glas-forurenet")) NK.el("glas-forurenet").hidden = true;
        this.visFare(V > 0.05 ? St.gasFaremaerker(gg.gasrum) : null);
        if (this.valg.panel) this.valg.panel(this);
        this.visGraf();
        this.sidsteSignatur = this.signatur();
    };

    /* M9: grafen i panelet. valg.graf(side) giver en definition til
       NK.Graf.tegn eller null (saa skjules #graf-boks). Panelet opdateres,
       hver gang noget paa bordet aendrer sig, men grafen tegnes kun om,
       naar definitionen eller laerredets stoerrelse skifter. Svaret (grafens
       maal fra NK.Graf.tegn) gemmes i side.graf til selvtesten. */
    P.visGraf = function (tving) {
        var laerred = NK.el("graf-laerred");
        if (!laerred || !this.valg.graf || !NK.Graf) return null;
        var boks = NK.el("graf-boks") || laerred;
        var def = this.valg.graf(this);
        boks.hidden = !def;
        if (!def) { laerred.dataset.noegle = ""; this.graf = null; return null; }
        var noegle = JSON.stringify(def, function (k, v) { return typeof v === "function" ? "f" : v; }) +
            "|" + laerred.clientWidth + "x" + laerred.clientHeight + "|" + (window.devicePixelRatio || 1);
        if (!tving && this.graf && laerred.dataset.noegle === noegle) return this.graf;
        laerred.dataset.noegle = noegle;
        this.graf = NK.Graf.tegn(laerred, def);
        return this.graf;
    };

    /* F74: faremaerkerne paa det valgte glas i stor stoerrelse med navn.
       Piktogrammerne tegnes af den samme T.tegnPiktogram som paa etiketten,
       paa et lille laerred i skaermens oploesning, saa de er skarpe. Raekken
       bygges kun om, naar maerkerne skifter. */
    P.visFare = function (maerker) {
        var el = NK.el("glas-fare");
        if (!el) return;
        maerker = maerker || [];
        /* M17: er piktogramfilerne ikke indlaest endnu, tegnes raekken om,
           naar de er */
        var noegle = maerker.join(",") + (NK.Tegning.piktogramKlar && !NK.Tegning.piktogramKlar(maerker) ? "~" : "");
        el.hidden = !maerker.length;
        if (el.dataset.noegle === noegle) return;
        el.dataset.noegle = noegle;
        el.textContent = "";
        var PX = 38, dpr = window.devicePixelRatio || 1;
        maerker.forEach(function (m) {
            var fig = document.createElement("figure");
            fig.className = "fare";
            var c = document.createElement("canvas");
            c.width = Math.round(PX * dpr);
            c.height = Math.round(PX * dpr);
            c.style.width = PX + "px";
            c.style.height = PX + "px";
            var ctx = c.getContext("2d");
            ctx.scale(dpr, dpr);
            NK.Tegning.tegnPiktogram(ctx, m, PX / 2, PX / 2, PX / 2 - 1.5);
            var navn = (St.MAERKE_NAVN && St.MAERKE_NAVN[m]) || m;
            c.setAttribute("role", "img");
            c.setAttribute("aria-label", navn);
            var cap = document.createElement("figcaption");
            cap.textContent = navn;
            fig.appendChild(c);
            fig.appendChild(cap);
            el.appendChild(fig);
        });
    };

    /* Et kort aftryk af tilstanden, saa panelet kun tegnes om, naar noget
       har aendret sig */
    P.signatur = function () {
        var b = this.bord();
        var c = b.valgtBeholder();
        var forrum = this.rum ? this.rum.nu.navn + "|" : "";
        /* K10: skemaet paa plastlommen skal tegnes om, naar et felt
           skifter tilstand - ogsaa naar ingen draabe er valgt */
        if (this.lommeskema) forrum += this.lommeskema.signatur() + "|";
        /* K7: et glas, der opsamler gas: gassen og vandet i det */
        var gs = !c && b.valgtOpsamler ? b.valgtOpsamler() : null;
        if (gs) {
            var gd = [forrum, gs.navn, "gas", Math.round((gs.vand || 0) * 2), this.uheld()];
            Object.keys(gs.gasrum.n).sort().forEach(function (n) { gd.push(n + ":" + Math.round(St.gasMl(gs.gasrum, n) * 10)); });
            if (this.valg.signatur) gd.push(this.valg.signatur(this));
            return gd.join("|");
        }
        if (!c) return forrum + "ingen|" + this.uheld();
        var o = B.samlet(c);
        var ph = B.pH(c);
        var dele = [forrum, c.navn, Math.round(B.volumen(c) * 10), Math.round(o.T * 2),
            this.uheld(), c.koger ? 1 : 0, ph === null ? "" : Math.round(ph * 10), c.forurenet ? c.forurenet.length : 0];
        Object.keys(o.n).sort().forEach(function (n) { dele.push(n + ":" + Math.round(o.n[n] * 10)); });
        if (this.valg.signatur) dele.push(this.valg.signatur(this));
        return dele.join("|");
    };

    /* ----- Zoomboblen i panelet -------------------------------------------- */
    P.tegnBoble = function () {
        var c = NK.el("boble-laerred");
        if (!c || !this.bobleL) return;
        /* M32: i et foldet panel er der ingen boble at tegne */
        if (this.panelSkjult) return;
        var vis = !!this.bord().valgtBeholder();
        if (c.hidden !== !vis) c.hidden = !vis;
        if (!vis) return;
        this.bobleL.tilpas();
        var ctx = this.bobleL.ctx;
        ctx.clearRect(0, 0, this.bobleL.b, this.bobleL.h);
        this.verden().tegnBoble(ctx, this.bobleL.b / 2, this.bobleL.h / 2);
    };

    /* ----- Beskeden paa scenen --------------------------------------------- */
    /* sek: hvor laenge den staar (2,8 s, hvis intet er sagt) */
    P.besked = function (tekst, slags, sek) {
        var el = NK.el("scenebesked");
        if (!el) return;
        el.className = "scenebesked";
        void el.offsetWidth;
        el.textContent = tekst;
        el.className = "scenebesked vis " + (slags || "");
        window.clearTimeout(this.beskedUr);
        this.beskedUr = window.setTimeout(function () { el.classList.remove("vis"); }, (sek || 2.8) * 1000);
    };

    /* ----- En replik paa scenen ----------------------------------------------
       Forloebet siger noget: en konsekvens { sig } eller et trins eget sig.
       Er der en laerer paa bordet, siger han det - kommer ind, siger
       linjerne og gaar igen (laererReplik i forsoegets laerer.js). Er der
       ingen, eller kan han ikke lige nu, bliver det en besked, saa ingen
       linje gaar tabt. valg kan have peg, glimt, udtryk og slags med. */
    P.sig = function (tekst, valg, kilde) {
        var b = this.bord();
        if (b && b.laererReplik && b.laererReplik(tekst, valg || {}, kilde)) return;
        var linje = Array.isArray(tekst) ? tekst.join(" ") : tekst;
        if (NK.Vilkaar && NK.Vilkaar.udfyld) linje = NK.Vilkaar.udfyld(linje, b);
        this.noterReplik(linje, "");
        this.besked(linje, (valg && valg.slags) || "info");
    };

    /* ----- Replikkerne: et varigt sted (S13) --------------------------------
       Det, der siges i taleboblen, forsvinder igen, og intet, der betyder
       noget, maa kun findes dér. Har siden kortet #replik-kort, lander det,
       der bliver sagt, ogsaa i en liste, eleven kan laese igen: den seneste
       linje staar fremme, alle under »Alle«. Forloebets replikker kommer
       altid med; Kemichaels egne scener (uheld, advarsler) kun dem, forsoeget
       naevner i valg.historik; smaasnakken aldrig. Linjen noteres, naar den
       SIGES (kemichael.js kalder NK.vedReplik), saa listen staar i den
       raekkefoelge, eleven hoerte den. Start forfra rydder den. */
    P.bygReplikker = function () {
        var mig = this;
        if (!NK.el("replik-kort") && !NK.el("replik-liste")) return;
        this.replikker = [];
        var med = ["replik"].concat(this.valg.historik || []);
        NK.vedReplik = function (tekst, om) {
            if (med.indexOf(om && om.scene) < 0) return;
            mig.noterReplik(tekst, om.hvem);
        };
        this.visReplikker();
    };

    P.noterReplik = function (tekst, hvem) {
        if (!this.replikker || !tekst) return;
        this.replikker.push({ tekst: tekst, hvem: hvem || "" });
        if (this.replikker.length > 80) this.replikker.shift();
        this.visReplikker();
    };

    P.visReplikker = function () {
        var kort = NK.el("replik-kort");
        if (!this.replikker) return;
        var r = this.replikker;
        if (kort) kort.hidden = !r.length;
        if (NK.el("replik-ingen")) NK.el("replik-ingen").hidden = r.length > 0;
        if (NK.el("replik-antal")) NK.saetTekst("replik-antal", r.length ? String(r.length) : "");
        function linje(el, x) {
            el.textContent = "";
            if (x.hvem) {
                var b = document.createElement("b");
                b.textContent = x.hvem + ": ";
                el.appendChild(b);
            }
            el.appendChild(document.createTextNode(x.tekst));
        }
        var sidst = NK.el("replik-sidst");
        if (sidst) { if (r.length) linje(sidst, r[r.length - 1]); else sidst.textContent = ""; }
        var fold = NK.el("replik-fold"), liste = NK.el("replik-liste");
        if (fold) fold.hidden = r.length < 2;
        if (liste) {
            liste.textContent = "";
            r.forEach(function (x) {
                var li = document.createElement("li");
                linje(li, x);
                liste.appendChild(li);
            });
            liste.scrollTop = liste.scrollHeight;
        }
    };

    /* ----- Uheldene under noterne (F56) ------------------------------------
       Én linje pr. uheld (»Uheld 1: Glas 3 væltede, og indholdet løb
       ud«) og taelleren i noternes hjoerne. Listen bygges kun om, naar der
       er kommet et uheld til eller forsvundet nogen (Start forfra). */
    P.visUheld = function () {
        var liste = NK.el("uheld-liste"), maerke = NK.el("noter-uheld");
        if (!liste && !maerke) return;
        var u = this.uheldListe();
        if (maerke) {
            NK.saetTekst("noter-uheld", "Uheld: " + u.length);
            maerke.classList.toggle("nogen", u.length > 0);
        }
        if (!liste || liste.dataset.antal === String(u.length)) return;
        liste.dataset.antal = String(u.length);
        liste.textContent = "";
        u.forEach(function (x, i) {
            var li = document.createElement("li"), b = document.createElement("b");
            b.textContent = "Uheld " + (i + 1) + ": ";
            li.appendChild(b);
            li.appendChild(document.createTextNode(x.kort));
            liste.appendChild(li);
        });
        liste.scrollTop = liste.scrollHeight;
        if (NK.el("uheld-ingen")) NK.el("uheld-ingen").hidden = u.length > 0;
    };

    /* ----- Overlays, intro og lyd ------------------------------------------ */
    P.lukOverlay = function () {
        var aabne = document.querySelectorAll(".overlay.vis");
        for (var i = 0; i < aabne.length; i++) aabne[i].classList.remove("vis");
    };

    P.aabnIntro = function () {
        if (!NK.el("intro")) return;
        NK.Rundvisning.luk();
        this.lukOverlay();
        NK.el("intro").classList.add("vis");
        if (NK.el("intro-start")) NK.el("intro-start").focus({ preventScroll: true });
    };

    /* Teoriboksen: forsoegets teori i et overlay, saa panelet kun har det,
       man bruger undervejs. Teksten staar i tekst.js som blokke. */
    P.aabnTeori = function () {
        if (!NK.el("teori")) return;
        NK.Rundvisning.luk();
        this.lukOverlay();
        NK.el("teori").classList.add("vis");
        if (NK.el("teori-luk")) NK.el("teori-luk").focus({ preventScroll: true });
    };

    P.introFoersteGang = function () {
        var noegle = "nk-" + this.navn + "-intro";
        var set = !!gemt(noegle);
        gemt(noegle, "set");
        /* introPaaKnap: introen ligger bag sin knap og kommer ikke af sig selv */
        if (!set && !this.valg.introPaaKnap) this.aabnIntro();
    };

    P.visLyd = function () {
        var knap = NK.el("lydknap");
        if (!knap) return;
        var til = NK.Lyd.erTil();
        knap.classList.toggle("fra", !til);
        knap.setAttribute("aria-pressed", til ? "true" : "false");
    };

    P.skiftLyd = function () {
        NK.Lyd.saet(!NK.Lyd.erTil());
        NK.Lyd.laasOp();
        this.visLyd();
    };

    /* ----- M32: panelet foldet vaek -------------------------------------
       ÉN knap (#foldknap) i toplinjens venstre hjoerne goer begge dele og
       staar samme sted i begge tilstande, saa den er let at finde igen.
       Tasten P goer det samme. Esc goer det IKKE: Esc lukker overlays og
       den store zoomboble, og én tast skal ikke vaere to ting. Tilstanden
       huskes ikke mellem besoeg - panelet rummer forloebet, og en elev, der
       har foldet det vaek og glemt det, skal ikke staa uden vejledning
       naeste gang. Laerredet maaler sig selv om i hver ramme, saa scenen
       vokser af sig selv, naar gridden faar én kolonne (grund.css).
       vis: true/false, eller intet for at skifte.
       Er der en vejledning (#forloeb-kort), bliver trinnet staaende i en smal
       spalte med en stor knap, der folder panelet frem igen (panel-smal). */
    P.foldPanel = function (vis) {
        var knap = NK.el("foldknap");
        if (!knap) return false;
        var skjul = vis === undefined ? !this.panelSkjult : !vis;
        this.panelSkjult = skjul;
        document.body.classList.toggle("panel-skjult", skjul);
        document.body.classList.toggle("panel-smal", skjul && this.smalKnap());
        knap.setAttribute("aria-expanded", skjul ? "false" : "true");
        knap.title = skjul ? "Fold panelet frem (P)" : "Fold panelet væk (P)";
        /* Fokus maa ikke blive staaende paa en knap, der ikke ses mere */
        var panel = NK.el(knap.getAttribute("aria-controls"));
        if (skjul && panel && panel.contains(document.activeElement)) knap.focus();
        if (!skjul) this.visGraf();
        return true;
    };

    /* Knappen i den smalle spalte laves her, saa siderne ikke skal have den
       i deres index.html. Svaret er, om der er en vejledning at vise */
    P.smalKnap = function () {
        var kort = NK.el("forloeb-kort"), mig = this;
        if (!kort) return false;
        if (NK.el("smalknap")) return true;
        var k = document.createElement("button");
        k.id = "smalknap";
        k.type = "button";
        k.className = "knap blaa smalknap";
        k.title = "Fold panelet frem (P)";
        k.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg><span>Vis hele panelet</span>';
        k.addEventListener("click", function () { mig.foldPanel(true); if (NK.el("foldknap")) NK.el("foldknap").focus({ preventScroll: true }); });
        kort.parentNode.insertBefore(k, kort.parentNode.firstChild);
        return true;
    };

    /* Rundvisningen viser ogsaa panelets kort, saa den folder panelet frem */
    P.rundvisning = function () {
        this.lukOverlay();
        this.foldPanel(true);
        NK.Rundvisning.start();
    };

    /* ----- M33: mundkurven ------------------------------------------------
       #tavsknap ved lydknappen (og tasten L) goer Kemichael tavs og lukker
       ham op igen; femte prik goer det samme af sig selv (kemichael.js).
       Hvad der stadig kommer igennem, afgoer laerer.js: kun det, han rydder
       op efter - resten bliver til en linje nederst paa scenen og noteres.
       Tilstanden staar i kemichael.js og huskes i nk-kemichael, som lyden
       huskes. Kun en side med knappen kan goere ham tavs (K.kanTie), saa
       han aldrig staar tavs et sted, hvor ingen kan lukke ham op igen. */
    P.visTavs = function () {
        var knap = NK.el("tavsknap"), K = NK.Kemichael;
        if (!knap || !K || !K.tavs) return;
        var tavs = K.tavs();
        knap.classList.toggle("tavs", tavs);
        knap.setAttribute("aria-pressed", tavs ? "false" : "true");
        knap.title = tavs ? "Lad Kemichael tale igen (L)" : "Få Kemichael til at tie (L)";
    };

    P.skiftTavs = function () {
        var K = NK.Kemichael;
        if (!NK.el("tavsknap") || !K || !K.tavs) return;
        var til = !K.tavs();
        K.tavs(til);
        var b = this.bord();
        if (b && b.laererMundkurv) b.laererMundkurv(til);
        this.besked(til ? "Kemichael tier. Han kommer kun, når der skal ryddes op." : "Kemichael taler igen.");
    };

    P.startForfra = function () {
        if (this.rum) this.rum.nulstil();
        else {
            this.etBord.holdt = null;
            this.etBord.baerer = null;
            this.etBord.nulstil();
        }
        if (this.forloeb) this.forloeb.nulstil();
        if (this.regning) this.regning.nulstil();
        if (this.lommeskema) this.lommeskema.nulstil();
        if (this.reaktionsskema) this.reaktionsskema.nulstil();
        if (this.saltopgave) this.saltopgave.nulstil();
        if (this.quiz) this.quiz.nulstil();
        if (this.serie) this.serie.nulstil();
        if (this.replikker) { this.replikker = []; this.visReplikker(); }
        if (this.visRum) this.visRum();
        this.opdaterForloeb();
        this.opdaterPanel();
        /* M6: det gemte forloeb slettes med det samme */
        this.gemNu();
    };

    /* Start forfra med en knap, der holdes nede i ms millisekunder. Den
       fyldes imens (--hold i grund.css). Et kort klik siger, hvad der skal
       til. Mellemrum og Enter kan holdes nede paa samme maade */
    P.holdForfra = function (knap, ms) {
        if (!knap) return;
        var mig = this, ur = null, naaet = false;
        knap.classList.add("holdknap");
        knap.style.setProperty("--hold", ms + "ms");
        function ned() {
            if (ur) return;
            naaet = false;
            knap.classList.add("holdes");
            ur = window.setTimeout(function () { ur = null; naaet = true; knap.classList.remove("holdes"); mig.startForfra(); }, ms);
        }
        function op(sig) {
            if (!ur) return;
            window.clearTimeout(ur); ur = null;
            knap.classList.remove("holdes");
            if (sig && !naaet) mig.besked("Hold knappen Start forfra nede i 1 sekund for at slette det hele og begynde forfra.", "info", 5);
        }
        knap.addEventListener("pointerdown", function (e) { if (!e.button) ned(); });
        ["pointerleave", "pointercancel", "blur"].forEach(function (h) { knap.addEventListener(h, function () { op(false); }); });
        knap.addEventListener("pointerup", function () { op(true); });
        knap.addEventListener("contextmenu", function (e) { e.preventDefault(); });
        knap.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) ned(); } });
        knap.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); op(true); } });
    };

    /* ----- Gemningen (M6) -----------------------------------------------
       Forloebet gemmer sit eget (trin, udloesere, flag, journaler) og
       beder siden om resten gennem ekstra: uheldene paa bordet (eller i
       hvert rum), replikkerne og forsoegets egne dataholdere. */
    P.bordene = function () {
        if (!this.rum) return this.etBord ? { "": this.etBord } : {};
        var ud = {};
        this.rum.rum.forEach(function (r) { ud[r.navn] = r.bord; });
        return ud;
    };

    P.historieTilstand = function () {
        var bb = this.bordene(), uheld = {}, h = this.valg.historie;
        Object.keys(bb).forEach(function (n) {
            var b = bb[n];
            uheld[n] = { antal: b.antalUheld || 0, liste: b.uheldListe || [], haendt: b.haendt || {}, opryddet: b.opryddet || {},
                         oejeblik: b.oejeblik || {} };
        });
        return { uheld: uheld, replikker: this.replikker || null, historie: h || null };
    };

    P.saetHistorie = function (t) {
        if (!t) return;
        var bb = this.bordene(), h = this.valg.historie;
        Object.keys(t.uheld || {}).forEach(function (n) {
            var b = bb[n], u = t.uheld[n];
            if (!b || !u) return;
            b.antalUheld = u.antal || 0;
            b.uheldListe = u.liste || [];
            b.haendt = u.haendt || {};
            b.opryddet = u.opryddet || {};
            /* M40: uheldenes oejeblikke; et forloeb gemt foer M40 har ingen */
            b.oejeblik = u.oejeblik || {};
        });
        if (this.replikker && Array.isArray(t.replikker)) this.replikker = t.replikker.slice(-80);
        /* Dataholderne fyldes paa stedet: forsoeget holder fast i dem */
        if (h && t.historie) {
            Object.keys(h).forEach(function (n) {
                var holder = h[n], gemt = t.historie[n];
                if (!holder || typeof holder !== "object" || !gemt) return;
                Object.keys(holder).forEach(function (k) { delete holder[k]; });
                Object.keys(gemt).forEach(function (k) { holder[k] = gemt[k]; });
            });
        }
    };

    /* Er der noget at fortsaette fra? Et trin, en iagttagelse eller et
       uheld. En udloeser, der fyrede af sig selv ved opstarten, er ikke
       nok til at sige »du fortsaetter«. */
    P.harHistorie = function () {
        var f = this.forloeb;
        if (!f) return false;
        if (f.nummer() > 0 || this.uheld() > 0) return true;
        var J = NK.Journal;
        return !!J && Object.keys(J.alle).some(function (id) { return J.alle[id].antal() > 0; });
    };

    /* Gemmer historien, hvis den har aendret sig. Er den som ved en ny
       start, slettes det gemte i stedet. */
    P.gemNu = function () {
        var f = this.forloeb;
        if (!f || this.tomHistorie === undefined) return;
        var s;
        try { s = JSON.stringify(f.tilstand()); } catch (fejl) { return; }
        if (s === this.sidstGemt) return;
        this.sidstGemt = s;
        if (s === this.tomHistorie) f.glem();
        else f.gem(s);
    };

    /* Kaldes én gang ved opstarten, efter at forloebet, quizzen og
       tegneserien er bygget og foer forsoegets efterStart. */
    P.hentGemt = function () {
        var f = this.forloeb, mig = this;
        if (!f) return;
        var proeve = null;
        try { proeve = new window.URLSearchParams(window.location.search).get("proeve"); } catch (fejl) { /* intet */ }
        this.proeve = proeve;
        f.gemNoegle = "nk-" + f.navn + "-forloeb" + (proeve !== null ? "-proeve" : "");
        f.valg.ekstra = {
            tilstand: function () { return mig.historieTilstand(); },
            saetTilstand: function (t) { mig.saetHistorie(t); }
        };
        this.tomHistorie = JSON.stringify(f.tilstand());
        this.hentet = false;
        if (proeve === null || proeve === "hent") {
            var ok = false;
            try { ok = f.hent(); } catch (fejl) { ok = false; }
            if (ok) {
                this.hentet = this.harHistorie();
                if (this.replikker) this.visReplikker();
                this.visUheld();
            } else if (f.nummer() || Object.keys(f.fyret).length) {
                /* Et halvt hentet forloeb er vaerre end intet */
                f.nulstil();
            }
        }
        this.sidstGemt = JSON.stringify(f.tilstand());
        window.addEventListener("pagehide", function () { mig.gemNu(); });
    };

    /* Tilskuerionerne i linjen under tabellen er knapper: et klik loefter
       en ion op i tabellen og boblen, et klik mere saetter den ned (F27).
       Knapper inde i en label saetter ikke fluebenet. Linjen bygges kun
       om, naar den har aendret sig, saa et klik ikke rammer en knap, der
       lige er skiftet ud. */
    P.tilskuerNavne = function (navne, loeftede) {
        var el = NK.el("tilskuere-navne");
        var noegle = navne.join(",") + "|" + loeftede.join(",");
        if (el.dataset.noegle === noegle) return;
        el.dataset.noegle = noegle;
        el.textContent = "";
        el.appendChild(document.createTextNode("("));
        navne.forEach(function (n, i) {
            if (i) el.appendChild(document.createTextNode(", "));
            var op = loeftede.indexOf(n) >= 0;
            var k = document.createElement("button");
            k.type = "button";
            k.className = "tilskuer-ion" + (op ? " loeftet" : "");
            k.dataset.ion = n;
            k.textContent = (op ? "↑ " : "") + St.formel(n);
            k.title = op ? "Sæt " + St.formel(n) + " ned blandt tilskuerne igen" : "Løft " + St.formel(n) + " op i tabellen og boblen";
            el.appendChild(k);
        });
        el.appendChild(document.createTextNode(")"));
    };

    /* ----- Logbogen, hvis siden har en ------------------------------------- */
    /* Indholdet, som tabellen og noterne viser det: kun det, der er nok af
       til at ses (som boblen), den stoerste koncentration foerst og fast
       stof til sidst; tilskuerionerne for sig (ekstra), naar fluebenet er
       sat, og ellers slet ikke. */
    P.indhold = function (b, o) {
        var tilskuere = b.tilskuereI ? b.tilskuereI(o) : [];
        function raekkerAf(navne) {
            var opl = [], fast = [];
            navne.forEach(function (navn) {
                var s = St.stof(navn);
                /* F110: et gram-stof (M13) skrives i gram, som paa vaegten
                   og i Stof.maengdeTekst - baade et materiale (chips) og
                   det, der er trukket ud af det (fedt). Foer stod det
                   oploeste fedt i »mM« (mikrogram pr. mL), og materialet
                   stod der slet ikke. Uden en formel staar navnet. */
                if (s.gram) {
                    var g = St.gram(o, navn);
                    (s.fase === "s" ? fast : opl).push({ navn: navn, formel: s.formel === navn ? s.dansk : St.formel(navn, true),
                        tal: g, fast: s.fase === "s", vaerdi: tal(g, g < 1 ? 3 : 2), enhed: "g" });
                    return;
                }
                /* Fast stof taeller i stofmaengde og ikke i koncentration:
                   et tungtoploeseligt salt har ingen koncentration, der
                   siger noget - det ligger der. Et fnug staar i µmol, saa
                   der aldrig kommer til at staa "0,00 mmol" om noget, der
                   er der. */
                if (s.fase === "s") {
                    var n = o.n[navn];
                    fast.push({ navn: navn, formel: St.formel(navn, true), tal: n, fast: true,
                                vaerdi: n < 10 ? tal(n, 1) : tal(n / 1000, 2),
                                enhed: n < 10 ? "µmol" : "mmol" });
                }
                else if (s.fase === "aq") opl.push({ navn: navn, formel: St.formel(navn, true), tal: St.konc(o, navn), vaerdi: tal(St.konc(o, navn), o.V > 0 && St.konc(o, navn) < 1 ? 2 : 1), enhed: "mM" });
            });
            function stoerst(a, b2) { return b2.tal - a.tal; }
            return opl.sort(stoerst).concat(fast.sort(stoerst));
        }
        /* F110: et materiale er ikke en partikel i boblen (St.synlig), men
           det staar i glasset og skal staa i tabellen */
        var synlige = Object.keys(o.n).filter(function (navn) {
            var st = St.STOFFER[navn];
            return St.synlig(o, navn) || !!(st && st.andele && o.n[navn] > 1e-3);
        });
        return {
            tilskuere: tilskuere,
            raekker: raekkerAf(synlige.filter(function (n) { return tilskuere.indexOf(n) < 0; })),
            ekstra: b.visTilskuere ? raekkerAf(tilskuere) : []
        };
    };

    P.aflaesning = function () {
        var b = this.bord();
        var c = b.valgtBeholder();
        if (!c) return null;
        var o = B.samlet(c);
        var dele = [stor(c.titel) + ": " + tal(B.volumen(c)) + " mL"];
        if (B.volumen(c) > 0.05) {
            dele.push(NK.Tegning.temperaturTekst(o.T));
            var ph = B.pH(c);
            if (ph !== null) dele.push("pH " + tal(ph, 1));
        }
        /* Det samme som tabellen, i samme orden */
        var ind = this.indhold(b, o);
        var stoffer = ind.raekker.concat(ind.ekstra).map(function (rk) {
            return (rk.fast ? rk.formel : St.formel(rk.navn)) + " " + rk.vaerdi + " " + rk.enhed;
        });
        if (stoffer.length) dele.push(stoffer.join(", "));
        var v = b.g && b.g.vaegt;
        if (v && b.masseePaa && b.masseePaa(v) > 0 && c.paa === v) dele.push("vægt " + b.vaegtTekst(v));
        var fu = b.forureningTekst ? b.forureningTekst(c) : null;
        if (fu) dele.push(fu.replace(/^Forurenet/, "forurenet").replace(/\.$/, ""));
        return dele.join("; ");
    };

    /* Noterne foldes ud fra toplinjen og ind igen (vis: true/false, eller
       intet for at skifte) */
    P.skiftNoter = function (vis) {
        var el = NK.el("noter"), kn = NK.el("noterknap");
        if (!el) return false;
        if (vis === undefined) vis = el.hidden;
        var aabnes = vis && el.hidden;
        el.hidden = !vis;
        if (kn) {
            kn.setAttribute("aria-expanded", vis ? "true" : "false");
            kn.classList.toggle("aktiv", !!vis);
        }
        var felt = NK.el("logbog-tekst");
        /* F56: med faner aabner noterne altid paa »Uheld og replikker« */
        if (aabnes && NK.el("noter-faner")) {
            this.vaelgFane("sket");
            if (NK.el("fane-sket")) NK.el("fane-sket").focus();
        } else if (vis && felt && !NK.el("noter-faner")) felt.focus();
        if (!vis && felt && document.activeElement === felt) felt.blur();
        if (!vis && document.activeElement && el.contains(document.activeElement)) document.activeElement.blur();
        return true;
    };

    /* F56: fanen "sket" (uheld og replikker) eller "egne" (mine noter) */
    P.vaelgFane = function (navn) {
        ["sket", "egne"].forEach(function (n) {
            var k = NK.el("fane-" + n), p = NK.el("noter-" + n);
            if (k) k.setAttribute("aria-selected", n === navn ? "true" : "false");
            if (k) k.tabIndex = n === navn ? 0 : -1;
            if (p) p.hidden = n !== navn;
        });
        if (NK.el("logbog-ryd")) NK.el("logbog-ryd").hidden = navn !== "egne";
        if (navn === "sket") { this.visUheld(); this.visReplikker(); }
        this.fane = navn;
    };

    P.logbogGem = function () {
        var el = NK.el("logbog-tekst");
        if (el) gemt("nk-" + this.navn + "-logbog", el.value);
    };

    P.logbogNoter = function () {
        var linje = this.aflaesning();
        if (!linje) { this.besked("Klik på et glas først.", "advarsel"); return; }
        var el = NK.el("logbog-tekst");
        if (NK.el("noter-faner")) this.vaelgFane("egne");
        var nu = new Date();
        var klokken = (nu.getHours() < 10 ? "0" : "") + nu.getHours() + ":" + (nu.getMinutes() < 10 ? "0" : "") + nu.getMinutes();
        el.value = (el.value ? el.value.replace(/\s+$/, "") + "\n" : "") + klokken + " " + linje;
        el.scrollTop = el.scrollHeight;
        this.logbogGem();
        /* I de udfoldede noter skriver man videre efter aflaesningen, saa
           markoeren staar dér, og tasterne gaar ikke til bordet */
        if (NK.el("noter") && !NK.el("noter").hidden) {
            el.focus();
            el.selectionStart = el.selectionEnd = el.value.length;
        }
        if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
    };

    /* ----- Forloebet i panelet -----------------------------------------------
       Logikken staar i forloeb.js og ved intet om HTML. Her staar kun,
       hvordan trinnet vises: teksten, taelleren og hintknappen. En side
       uden forloeb-kort mister ingenting. */
    P.opdaterForloeb = function () {
        var f = this.forloeb;
        if (!f) return;
        var t = f.nuTrin();
        var tekst = NK.el("forloeb-tekst");
        if (tekst) NK.saetTekst("forloeb-tekst", t ? t.tekst : (this.valg.forloeb.slutTekst || "Alle trin er gjort."));
        var taeller = NK.el("forloeb-taeller");
        if (taeller) NK.saetTekst("forloeb-taeller", f.nummer() + "/" + f.trin.length);
        var knap = NK.el("hintknap");
        if (knap) knap.disabled = !t || !t.hint;
        var kort = NK.el("forloeb-kort");
        if (kort) kort.classList.toggle("faerdig", f.faerdig);
        var liste = NK.el("forloeb-liste");
        if (liste) {
            liste.innerHTML = "";
            /* F49: et forsoeg i flere dele kan folde de dele, eleven ikke
               staar i, sammen til én linje - naar delene har titler
               (valg.dele.titler, M39 og dele.js). Uden det staar alle
               trin i listen som foer. */
            var fd = this.dele && this.dele.valg.titler ? this.dele.valg : null;
            var nuDel = fd ? this.dele.nu() : null, vist = {};
            f.trin.forEach(function (x) {
                var li = document.createElement("li");
                if (fd && x.del && String(x.del) !== String(nuDel)) {
                    if (vist[x.del]) return;
                    vist[x.del] = true;
                    var dens = f.trin.filter(function (y) { return y.del === x.del; });
                    var gjorte = dens.filter(function (y) { return f.erGjort(y.id); }).length;
                    li.textContent = (fd.titler && fd.titler[x.del] || ("Del " + x.del)) + " (" + gjorte + "/" + dens.length + ")";
                    li.className = "gruppe" + (gjorte === dens.length ? " gjort" : "");
                    liste.appendChild(li);
                    return;
                }
                li.textContent = x.kort || x.tekst;
                li.className = f.erGjort(x.id) ? "gjort" : (x === t ? "nu" : "");
                liste.appendChild(li);
            });
        }
    };

    /* Hintet peger paa det, trinnet handler om. Det kan vaere en genstand
       paa bordet (den markeres paa scenen) eller noget i panelet, fx en
       knap (det blinker kort). Et trin behoever ikke pege paa noget. */
    P.visHint = function () {
        var f = this.forloeb;
        if (!f) return;
        var t = f.nuTrin();
        if (!t || !t.hint) return;
        this.besked(t.hint, "hint");
        if (!t.peg) return;
        if (this.bord().g[t.peg]) { this.bord().markér(t.peg, 3.5); return; }
        var el = NK.el(t.peg);
        if (!el) return;
        el.classList.remove("peger");
        void el.offsetWidth;
        el.classList.add("peger");
        window.setTimeout(function () { el.classList.remove("peger"); }, 2400);
    };

    /* ----- Teksterne ---------------------------------------------------------
       Al prosa i et forsoeg staar i dets js/tekst.js som { id: tekst }, saa
       en oevelsesvejledning kan oversaettes til én fil, og hele forsoegets
       sprog kan laeses igennem ét sted. HTML'en er kun stilladset.
       En streng bliver til tekst i elementet; en liste bliver til punkter i
       en <ul> eller <ol>. */
    P.fyldTekster = function (tekster) {
        if (!tekster) return;
        Object.keys(tekster).forEach(function (id) {
            var el = NK.el(id);
            if (!el) return;
            var t = tekster[id];
            if (Array.isArray(t) && el.classList.contains("tekstblokke")) {
                fyldBlokke(el, t);
            } else if (Array.isArray(t)) {
                if (t.length && typeof t[0] !== "string") return;   /* fx rundvisningens stop */
                el.innerHTML = "";
                t.forEach(function (linje) {
                    var li = document.createElement("li");
                    li.innerHTML = linje;
                    el.appendChild(li);
                });
            } else if (t && typeof t === "object") {
                /* Et opslag under en noegle er data og ikke tekst - quizzens
                   spoergsmaal, tegneseriens ord. Det maa aldrig havne i et
                   element, bare fordi der tilfaeldigvis findes et med samme
                   id (saa stod der "[object Object]" i overlayet). */
                return;
            } else if (el.tagName === "TITLE") {
                document.title = t;
            } else {
                el.innerHTML = t;
            }
        });
    };

    /* Et element med klassen tekstblokke faar en liste af blokke: en streng
       er et afsnit, { overskrift } en mellemrubrik og { ligning, lille } en
       ligning i sin egen ramme. Saadan skrives teorien i tekst.js. */
    function fyldBlokke(el, blokke) {
        el.innerHTML = "";
        blokke.forEach(function (b) {
            var ny;
            if (typeof b === "string") {
                ny = document.createElement("p");
                ny.innerHTML = b;
            } else if (b.overskrift) {
                ny = document.createElement("h3");
                ny.innerHTML = b.overskrift;
            } else if (b.ligning) {
                ny = document.createElement("div");
                ny.className = "ligning" + (b.lille ? " lille" : "");
                ny.innerHTML = b.ligning;
            }
            if (ny) el.appendChild(ny);
        });
    }

    /* ----- Rumknapper, naar siden har flere rum ----------------------------- */
    var HAENGELAAS = '<svg class="haengelaas" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10.5" rx="2.2"/><path d="M8.2 10.5V7.2a3.8 3.8 0 0 1 7.6 0v3.3"/></svg>';

    P.bygRumknapper = function () {
        var mig = this, boks = NK.el("rumknapper");
        if (!boks || !this.rum) return;
        boks.innerHTML = "";
        this.rum.rum.forEach(function (r) {
            var k = document.createElement("button");
            k.type = "button";
            k.className = "knap";
            k.textContent = r.titel;
            k.dataset.rum = r.navn;
            /* P9: et rum med en doer, der kan vaere laast, faar
               tegneserieknappens haengelaas; CSS viser den kun, naar
               knappen er laast (visRum) */
            if (mig.rum.harLaas(r)) k.insertAdjacentHTML("afterbegin", HAENGELAAS);
            k.addEventListener("click", function () {
                var d = r.i < mig.rum.nu.i ? -1 : (r.i > mig.rum.nu.i ? 1 : 0);
                mig.rum.gaaTil(r, d);
            });
            boks.appendChild(k);
        });
        this.visRum();
    };

    P.visRum = function () {
        var boks = NK.el("rumknapper");
        if (!boks || !this.rum) return;
        var knapper = boks.querySelectorAll("button");
        for (var i = 0; i < knapper.length; i++) {
            var aktiv = knapper[i].dataset.rum === this.rum.nu.navn;
            knapper[i].classList.toggle("aktiv", aktiv);
            knapper[i].setAttribute("aria-pressed", aktiv ? "true" : "false");
            /* P9: doeren ind i rummet er laast. Knappen er ikke disabled
               (som tegneserieknappen, M23): titlen siger hvorfor, og et
               klik siger det paa scenen (rum.gaaTil). Et rum uden laast
               roeres ikke. */
            var r = this.rum.find(knapper[i].dataset.rum);
            if (r && this.rum.harLaas(r)) {
                var laast = !aktiv && this.rum.laast(r);
                knapper[i].classList.toggle("laast", laast);
                if (laast) knapper[i].title = this.rum.laastBesked(r);
                else knapper[i].removeAttribute("title");
            }
        }
        this.opdaterPanel();
    };

    /* ----- Holdermenuen (P10) -------------------------------------------------
       En plan med en holder (rum.js) faar en menu nederst paa scenen, UNDER
       laerredet (din beslutning): den tager sin hoejde fra laerredet, og
       zoom er min(bredde, hoejde), saa et bord paa 1040 x 650 mister intet
       ved 1366 x 768, mens et paa 760 x 580 gaar fra 1,23 til 1,11. Til
       gengaeld har tingene i den en fast stoerrelse i pixels og kan laeses
       ved enhver zoom, og menuen daekker aldrig Kemichael. Hver ting er et
       lille billede tegnet af bordets egne tegnefunktioner
       (tegnGenstandHer) og fylder saa mange pladser, som dens type siger.
       Menuen er sidens, holderen rummets: et traek fra en ting i menuen er
       rum.udAfHolder, et klik rum.vaelgIHolder, og et klik paa menuen
       rum.holderKlik. Det baarne, der slippes over menuen, fanger rummet
       selv (overHolder). En side uden holder faar ingen menu. */
    var HOLDER_PLADS = 56;    /* px: én plads */
    var HOLDER_MELLEM = 6;    /* px mellem to pladser */

    P.visHolder = function () {
        if (!this.rum) return;
        var skal = !!this.rum.holder;
        if (skal !== !!this.holderMenu) this.bygHolder(skal);
        if (skal) this.tegnHolder();
    };

    P.bygHolder = function (skal) {
        var lr = NK.el("scene-laerred"), scene = lr && lr.parentNode, mig = this;
        if (this.holderMenu && this.holderMenu.parentNode) this.holderMenu.parentNode.removeChild(this.holderMenu);
        this.holderMenu = null;
        this.rum.overHolder = null;
        this.rum.vedHolderSigte = null;
        if (scene) scene.classList.toggle("har-holder", !!skal);
        if (!skal || !scene) return;
        var m = document.createElement("div");
        m.className = "holdermenu";
        m.id = "holdermenu";
        m.setAttribute("role", "group");
        m.setAttribute("aria-label", "Holderen: det, du bærer med dig mellem rummene");
        m.innerHTML = '<div class="holder-hoved"><span class="holder-titel">Holder</span><span class="holder-tal" id="holder-tal"></span></div>' +
            '<div class="holder-pladser" id="holder-pladser"></div>' +
            '<p class="holder-hjaelp" id="holder-hjaelp"></p>';
        scene.appendChild(m);
        this.holderMenu = m;
        this.rum.overHolder = function (ev) {
            var r = m.getBoundingClientRect();
            return r.height > 0 && ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
        };
        this.rum.vedHolderSigte = function () { mig.tegnHolder(); };
        /* En ting: et klik goer den klar (ogsaa fra tastaturet); et klik
           ved siden af tingene laegger det, der er klar paa bordet, i */
        m.addEventListener("click", function (e) {
            var k = e.target && e.target.closest ? e.target.closest(".holder-ting") : null;
            if (Date.now() - (mig.holderTrukket || 0) < 400) return;
            if (k) mig.rum.vaelgIHolder(+k.dataset.i);
            else mig.rum.holderKlik();
        });
        /* Et traek fra en ting tager den op i haanden: saa overtager
           laerredet musen, og resten er et almindeligt traek og slip */
        m.addEventListener("pointerdown", function (e) {
            var k = e.target && e.target.closest ? e.target.closest(".holder-ting") : null;
            if (!k || (e.button !== undefined && e.button !== 0)) return;
            mig.holderGreb = { i: +k.dataset.i, x: e.clientX, y: e.clientY };
            try { k.setPointerCapture(e.pointerId); } catch (fejl) { /* en proeves egen haendelse */ }
        });
        m.addEventListener("pointermove", function (e) {
            var g = mig.holderGreb;
            if (!g || Math.abs(e.clientX - g.x) + Math.abs(e.clientY - g.y) < 6) return;
            mig.holderGreb = null;
            var b = mig.bord();
            if (mig.rum.udAfHolder(g.i, b.tilBord(e))) {
                mig.holderTrukket = Date.now();
                try { b.canvas.setPointerCapture(e.pointerId); } catch (fejl) { /* en proeves egen haendelse */ }
                b.canvas.style.cursor = "grabbing";
            }
        });
        m.addEventListener("pointerup", function () { mig.holderGreb = null; });
        m.addEventListener("pointercancel", function () { mig.holderGreb = null; });
    };

    P.tegnHolder = function () {
        var m = this.holderMenu, rum = this.rum, h = rum && rum.holder, mig = this;
        if (!m || !h) return;
        var b = this.bord(), sg = rum.holderSigte;
        var kl = b.klar && b.g[b.klar] && b.holderKan && b.holderKan(b.g[b.klar]) ? b.g[b.klar] : null;
        var hk = rum.holderKlar !== null ? h.ting[rum.holderKlar] : null;
        m.classList.toggle("modtager", !!(sg && sg.ok));
        m.classList.toggle("afviser", !!(sg && !sg.ok));
        m.classList.toggle("klar", !!kl && !sg);
        var tekst = sg ? (sg.ok ? "Slip for at lægge " + sg.gg.titel + " i holderen." : sg.grund)
            : hk ? "Klik på bordet dér, hvor " + hk.gg.titel + " skal hen. Klik på " + (hk.gg.type.intetkoen ? "det" : "den") + " her igen for at fortryde."
            : kl ? "Klik her for at lægge " + kl.titel + " i holderen."
            : h.ting.length ? "Træk noget op på bordet, eller klik på det og så på bordet."
            : "Træk udstyr herned for at tage det med til et andet rum.";
        var hj = NK.el("holder-hjaelp");
        if (hj && hj.textContent !== tekst) hj.textContent = tekst;
        var brugt = rum.holderBrugt();
        var sig = h.pladser + "|" + h.ting.map(function (x) { return x.gg.navn; }).join(",") + "|" + rum.holderKlar + "|" +
                  (window.devicePixelRatio || 1) + "|" + NK.Sprites.alleKlar();
        if (m.dataset.sig === sig) return;
        m.dataset.sig = sig;
        var pl = NK.el("holder-pladser");
        pl.innerHTML = "";
        pl.style.gridTemplateColumns = "repeat(" + h.pladser + ", " + HOLDER_PLADS + "px)";
        h.ting.forEach(function (x, i) {
            var fy = rum.fylder(x.gg), navn = stor(x.gg.titel) + (fy === 1 ? " (én plads)" : " (" + fy + " pladser)");
            var k = document.createElement("button");
            k.type = "button";
            k.className = "holder-ting" + (rum.holderKlar === i ? " klar" : "");
            k.style.gridColumn = "span " + Math.min(fy, h.pladser);
            k.dataset.i = String(i);
            k.title = navn;
            k.setAttribute("aria-label", navn);
            k.setAttribute("aria-pressed", rum.holderKlar === i ? "true" : "false");
            var c = document.createElement("canvas");
            k.appendChild(c);
            pl.appendChild(k);
            mig.tegnIkon(c, x, Math.min(fy, h.pladser));
        });
        for (var j = brugt; j < h.pladser; j++) {
            var tom = document.createElement("span");
            tom.className = "holder-tom";
            pl.appendChild(tom);
        }
        var tal = NK.el("holder-tal");
        if (tal) tal.textContent = brugt + " af " + h.pladser;
    };

    /* Tingen tegnet af bordets egne tegnefunktioner, i fast stoerrelse:
       det, der fulgte med (proppen), med */
    P.tegnIkon = function (c, x, fy) {
        var b = this.bord(), gg = x.gg, dpr = window.devicePixelRatio || 1;
        var w = fy * HOLDER_PLADS + (fy - 1) * HOLDER_MELLEM - 6, hh = HOLDER_PLADS - 6;
        c.width = Math.round(w * dpr);
        c.height = Math.round(hh * dpr);
        c.style.width = w + "px";
        c.style.height = hh + "px";
        var ctx = c.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var alle = x.med.indexOf(gg) >= 0 ? x.med : [gg].concat(x.med);
        var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        alle.forEach(function (y) {
            var r = b.rekt(y, 0);
            x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y);
            x1 = Math.max(x1, r.x + r.b); y1 = Math.max(y1, r.y + r.h);
        });
        var s = Math.min((w - 6) / Math.max(1, x1 - x0), (hh - 6) / Math.max(1, y1 - y0), 1.2);
        ctx.translate(w / 2, hh / 2);
        ctx.scale(s, s);
        ctx.translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
        try {
            alle.forEach(function (y) { b.tegnGenstandHer(ctx, y, b.tid || 0); });
        } catch (fejl) {
            if (window.console) console.warn("laboratoriet: holderens billede af " + gg.navn, fejl);
        }
    };

    /* ----- Tastatur --------------------------------------------------------- */
    P.tastNed = function (e) {
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === "Escape") {
            var b = this.bord();
            this.skiftNoter(false);
            if (b) { b.klar = null; b.genvejMaal = null; }
            /* P10: en ting fra holderen, der er klar, er det ikke mere */
            if (this.rum && this.rum.holderKlar !== null && this.rum.holderKlar !== undefined) this.rum.vaelgIHolder(null);
            if (b && b.lukStorBoble) b.lukStorBoble();
            this.lukOverlay();
            NK.Rundvisning.luk();
            return;
        }
        if (e.key === "?" || e.key === "h" || e.key === "H") {
            if (NK.Rundvisning.aktiv()) NK.Rundvisning.luk();
            else this.rundvisning();
            return;
        }
        if ((e.key === "t" || e.key === "T") && NK.el("teori")) {
            if (NK.el("teori").classList.contains("vis")) this.lukOverlay();
            else if (!NK.Rundvisning.aktiv() && !document.querySelector(".overlay.vis")) this.aabnTeori();
            return;
        }
        if ((e.key === "g" || e.key === "G") && this.serie) {
            if (this.serie.aaben()) this.lukOverlay();
            else if (!NK.Rundvisning.aktiv() && !document.querySelector(".overlay.vis")) this.serie.klik();
            return;
        }
        if (NK.Rundvisning.aktiv() || document.querySelector(".overlay.vis")) return;
        if (e.key === "m" || e.key === "M") { this.skiftLyd(); return; }
        /* M32 og M33: P folder panelet, L lukker Kemichaels mund */
        if ((e.key === "p" || e.key === "P") && NK.el("foldknap")) { this.foldPanel(); return; }
        if ((e.key === "l" || e.key === "L") && NK.el("tavsknap")) { this.skiftTavs(); return; }
        if ((e.key === "n" || e.key === "N") && NK.el("noter")) { this.skiftNoter(); e.preventDefault(); return; }
        if ((e.key === "i" || e.key === "I") && this.forloeb) { this.visHint(); return; }
        /* Hold R: ryst det valgte glas (S16). Slippes paa keyup. */
        if ((e.key === "r" || e.key === "R") && NK.el("rystknap")) {
            var br = this.bord();
            if (!e.repeat && br && br.rystValgt) br.rystValgt(true);
            e.preventDefault();
            return;
        }
        /* M39: delene har deres egne taster (valg.dele.taster og vend) */
        if (this.dele && this.dele.tast(e)) { e.preventDefault(); return; }
        if (this.valg.tast && this.valg.tast.call(this, e)) { e.preventDefault(); return; }
        if (this.rum && this.rum.tast(e)) e.preventDefault();
    };

    /* ----- Tegneloekken ------------------------------------------------------
       Naeste ramme bestilles FOERST. Ellers ville én undtagelse et
       vilkaarligt sted i en ramme staa tilbage som en doed side: DOM'en
       svarer stadig, saa knapperne kan klikkes og gør, hvad de skal, men
       intet bliver tegnet igen, og saa ser hele forsoeget laast ud - ogsaa
       Start forfra. En daarlig ramme skal koste én ramme, ikke resten af
       timen. Fejlen skrives i konsollen den foerste gang, saa den stadig
       kan findes. */
    P.loekke = function (ts) {
        var mig = this;
        window.requestAnimationFrame(function (t) { mig.loekke(t); });
        try {
            this.ramme(ts);
        } catch (fejl) {
            if (!this.rammeFejl) {
                this.rammeFejl = fejl;
                if (window.console) window.console.error("laboratoriet: fejl i en tegneramme", fejl);
            }
            /* Tegn videre fra en kendt transform, saa den naeste ramme ikke
               arver en ubalanceret gemmestak */
            /* M4: et rum-spil har intet eget laerred - det er det aktive
               bords (rum.tilpas er bordets) - saa her nulstillede den
               ingenting i proeverummet, og undtagelsen blev slugt */
            try { (this.verden().laerred || this.bord().laerred).nulstil(); } catch (ignore) { /* saa var den vaek */ }
        }
    };

    P.ramme = function (ts) {
        var dt = (ts - this.sidsteTid) / 1000;
        this.sidsteTid = ts;
        if (!isFinite(dt) || dt < 0) dt = 0;
        if (dt > 0.1) dt = 0.1;

        var v = this.verden();
        v.tilpas();
        v.opdater(dt);
        v.tegn();
        this.tegnBoble();
        this.opdaterFyldOp();
        /* P10: menuen viser, om det, der er klar paa bordet, kan komme i */
        if (this.holderMenu) this.tegnHolder();

        /* Forloebet proeves ogsaa af sig selv, ikke kun naar eleven roerer
           noget: et glas, der staar og bliver varmt i et bad, aendrer
           tilstand uden at nogen har gjort noget. Fire gange i sekundet er
           rigeligt og koster nogle faa opslag. */
        if (this.forloeb) {
            this.forloebsUr = (this.forloebsUr || 0) + dt;
            if (this.forloebsUr > 0.25) { this.forloebsUr = 0; this.forloeb.opdater(); this.gemNu(); }
        }

        if (this.signatur() !== this.sidsteSignatur) this.opdaterPanel();
    };

    /* ----- »Fyld op til« (F29, F42, F61-F63) ----------------------------------
       Haenger sproejteflasken - eller en anden flaske, kolben eller et glas
       - over glasudstyr, man maaler rumfang i (bord.kanFyldeOp), staar der
       et lille felt ved pilen: »Fyld op til [ ] mL [Fyld]«, og glasset
       fyldes op til det i én haeldning (bord.fyldOpTil). Feltet har paa
       forhaand en vaerdi, der giver mening: det, der staar i glasset, plus
       det, pilen giver (bord.pilMl) - er der 5 mL, og giver pilen 5, staar
       der 10 (F61). Vaerdien skifter, naar glasset eller rumfanget gør, men
       ikke mens eleven skriver i feltet. Forslagsknapperne (F39, »dobbelt«)
       er fjernet igen (F63). Feltet laves her, saa alle forsoeg faar det
       uden egen markup.
       M28, F99: feltet haenger ikke laengere paa pilen. Bordet siger selv,
       hvad feltet gaelder (bord.fyldOpNu): det, der svaever over et glas,
       eller glasset paa hanens plads - og ved et maaleglas og ved hanen er
       der ingen pil, kun feltet. */
    P.fyldOpForslag = function (b, sv) {
        var fo = b.fyldOpFor ? b.fyldOpFor(sv) : null;
        if (!fo && !(sv && sv.svaev && sv.svaev.maal)) return null;
        var c = fo ? fo.glas : (sv.svaev.maal.kan.hane ? sv : sv.svaev.maal);
        /* M25: et glas, der har et nominelt rumfang skrevet paa sig
           (streger.nominel - maaleglasset: »100 mL«), er et glas, man
           aflaeser med vilje. Det faar intet forslag: feltet staar tomt,
           til eleven selv har skrevet, hvor mange mL hun skal bruge, og
           foerst da kommer der noget i. Baegerglas, kolbe og
           sproejteflaske har intet rumfang skrevet paa og beholder
           forslaget - dér er det en hjaelp og ikke en beslutning, der
           bliver taget for eleven. */
        if (c.type.streger && c.type.streger.nominel) return null;
        var V = B.volumen(c), p = fo ? fo.portion : (b.pilMl ? b.pilMl(sv) : null);
        if (!(p > 0)) p = 5;
        var loft = c.type.maks - 0.1;
        var mL = Math.round(V + p);
        if (mL > loft) mL = Math.floor(loft);
        return mL > V + 0.05 ? mL : null;
    };

    P.bygFyldOp = function () {
        var lr = NK.el("scene-laerred"), scene = lr && lr.parentNode, mig = this;
        if (!scene || this.fyldOp) return;
        var f = document.createElement("form");
        f.className = "fyldop";
        f.id = "fyldop";
        f.hidden = true;
        f.setAttribute("aria-label", "Fyld op til");
        f.innerHTML = '<label>Fyld op til <input id="fyldop-ml" type="text" inputmode="decimal" size="4" autocomplete="off"> <span id="fyldop-enhed">mL</span></label>' +
            '<button class="knap" type="submit">Fyld</button>';
        scene.appendChild(f);
        f.addEventListener("submit", function (e) {
            e.preventDefault();
            var b = mig.bord(), fo = b && b.fyldOpNu ? b.fyldOpNu() : null, inp = NK.el("fyldop-ml");
            var v = parseFloat(String(inp.value).replace(",", "."));
            if (!fo || !(v > 0)) { inp.focus(); return; }
            b.fyldOpTil(fo.kilde, fo.maal, v);
            inp.dataset.noegle = "";
            inp.blur();
        });
        this.fyldOp = f;
    };

    P.opdaterFyldOp = function () {
        var f = this.fyldOp;
        if (!f) return;
        var b = this.bord(), fo = b && b.fyldOpNu ? b.fyldOpNu() : null;
        var vis = !!(fo && !b.koer.optaget());
        if (!vis) {
            if (!f.hidden) {
                f.hidden = true;
                if (document.activeElement && f.contains(document.activeElement)) document.activeElement.blur();
            }
            return;
        }
        var sk = NK.Scene.skala(b.laerred.b, b.laerred.h);
        var cr = b.canvas.getBoundingClientRect(), pr = f.parentNode.getBoundingClientRect();
        /* F99: ved hanen kan feltet staa til venstre, med hoejre kant ved x */
        if (fo.venstre) f.hidden = false;
        var x = Math.round(Math.min(cr.left - pr.left + sk.dx + (fo.x + 25) * sk.s - (fo.venstre ? f.offsetWidth : 0), pr.width - 200));
        if (fo.venstre) x = Math.max(0, x);
        var y = Math.round(cr.top - pr.top + sk.dy + fo.y * sk.s - 16);
        if (f.dataset.sted !== x + "," + y) {
            f.style.left = x + "px";
            f.style.top = y + "px";
            f.dataset.sted = x + "," + y;
        }
        f.hidden = false;
        /* Vaerdien i feltet (F61). Ved hanen er det glasset selv, der
           fyldes (F53). */
        var inp = NK.el("fyldop-ml"), c = fo.glas;
        if (!inp || document.activeElement === inp) return;
        var enhed = fo.gram ? "g" : "mL", ee = NK.el("fyldop-enhed");
        if (ee && ee.textContent !== enhed) ee.textContent = enhed;
        var noegle = fo.kilde.navn + ">" + c.navn + ":" + B.volumen(c).toFixed(2);
        if (inp.dataset.noegle === noegle) return;
        inp.dataset.noegle = noegle;
        /* Massen skriver eleven altid selv */
        if (fo.gram) { inp.value = ""; inp.placeholder = "0,000".slice(0, 2 + (c.paa && c.paa.spec.decimaler || 3)); return; }
        var mL = this.fyldOpForslag(b, fo.kilde);
        inp.value = mL === null ? "" : String(mL);
        inp.placeholder = String(Math.round(B.volumen(c)));
    };

    /* ----- Opstart ------------------------------------------------------------ */
    P.start = function () {
        var mig = this, valg = this.valg;

        NK.Sprites.start();
        this.fyldTekster(valg.tekster);

        /* M18: forsoegets eget katalog af replikker. Staar der en noegle
           "kemichael" i forsoegets tekst.js, laegger Kemichael den oven i
           sine faelles puljer, saa han taler om DET HER forsoeg. */
        if (NK.Kemichael && NK.Kemichael.katalog) {
            NK.Kemichael.katalog(valg.tekster && valg.tekster.kemichael);
        }

        if (valg.plan) {
            this.rum = new NK.Rum(NK.el("scene-laerred"), valg.plan);
            this.rum.bindMus();
            this.rum.vedSkift = function (r, forrige) {
                mig.visRum();
                if (valg.vedSkift) valg.vedSkift.call(mig, r, forrige);
            };
            /* P9: en doer gik i laas eller op */
            this.rum.vedLaas = function () { mig.visRum(); };
            /* P10: holderen fik noget i eller mistede noget - og en plan
               med holder faar menuen nu (visHolder bygger den) */
            this.rum.vedHolder = function () { mig.visHolder(); };
            this.visHolder();
        } else {
            this.etBord = new NK.Bord(NK.el("scene-laerred"), valg.valg || NK.BORD_VALG);
            this.etBord.byg(valg.opstilling || NK.OPSTILLING);
            this.etBord.bindMus();
        }
        this.bygFyldOp();
        this.bygReplikker();

        var v = this.verden();
        v.vedAendring = function (grund) {
            if (mig.forloeb) mig.forloeb.opdater();
            mig.opdaterPanel();
            /* M39: Start forfra begynder i den foerste del */
            if (grund === "nulstil" && mig.dele) mig.dele.nulstil();
            if (valg.vedAendring) valg.vedAendring.call(mig, grund);
        };
        v.vedBesked = function (tekst, slags) {
            if (valg.vedBesked) valg.vedBesked.call(mig, tekst, slags);
            else mig.besked(tekst, slags);
        };
        /* F99: et klik paa hanen goer det samme som Fyld, naar feltet har
           et tal - ellers siger den, at der skal skrives et, og markoeren
           saettes i feltet */
        v.vedHaneKlik = function (gg) {
            var inp = NK.el("fyldop-ml"), f = mig.fyldOp;
            mig.opdaterFyldOp();
            var tal = inp ? parseFloat(String(inp.value).replace(",", ".")) : NaN;
            if (f && !f.hidden && tal > 0) {
                if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event("submit", { cancelable: true }));
                return true;
            }
            mig.besked("Skriv i feltet, hvor mange mL der skal være i " + (gg ? gg.titel : "glasset") + ", og tryk Fyld.");
            if (inp && f && !f.hidden) inp.focus();
            return false;
        };
        if (valg.vedHaendelse) {
            v.vedHaendelse = function (type, data, rum) { valg.vedHaendelse.call(mig, type, data, rum); };
        }
        /* K9: forsoeget kan tage et klik, foer bordet faar det */
        if (valg.vedKlik) {
            v.vedKlik = function (navn) { return valg.vedKlik.call(mig, navn) === true; };
        }

        /* Forloebet, hvis forsoeget har et. Det faar bordet som en funktion,
           saa det ogsaa virker med flere rum, hvor det aktive bord skifter. */
        if (valg.forloeb && NK.Forloeb) {
            var f = {};
            Object.keys(valg.forloeb).forEach(function (n) { f[n] = valg.forloeb[n]; });
            f.navn = f.navn || this.navn;
            f.bord = function () { return mig.bord(); };
            f.besked = function (tekst, slags) { mig.besked(tekst, slags); };
            f.sig = function (tekst, s, kilde) { mig.sig(tekst, s, kilde); };
            var forrigeTrin = f.vedTrin;
            f.vedTrin = function (t, F2) {
                mig.opdaterForloeb();
                if (t.sig) mig.sig(t.sig, { slags: "gjort" }, t);
                if (forrigeTrin) forrigeTrin.call(mig, t, F2);
            };
            var forrigeFaerdig = f.vedFaerdig;
            f.vedFaerdig = function (F2) {
                mig.opdaterForloeb();
                if (forrigeFaerdig) forrigeFaerdig.call(mig, F2);
            };
            /* M39: delenes laas og pil er flag i forloebet */
            if (valg.dele) {
                var forrigeFlag = f.vedFlag;
                f.vedFlag = function (navn, sat, F2) {
                    if (mig.dele) mig.dele.vedFlag(navn, sat);
                    if (forrigeFlag) forrigeFlag.call(mig, navn, sat, F2);
                };
            }
            this.forloeb = NK.Forloeb.saet(f);
        }

        /* Quizzen, hvis siden har kortet og forsoeget har spoergsmaal
           (laboratoriet/js/quiz.js). Spoergsmaalene staar i forsoegets
           tekst.js under "quiz"; kravet for at laase op i sidens valg. */
        if (NK.el("quiz-kort") && NK.Quiz) {
            var qIndhold = (valg.tekster && valg.tekster.quiz) || valg.quizIndhold;
            if (qIndhold && qIndhold.spoergsmaal && qIndhold.spoergsmaal.length) {
                this.quiz = NK.Quiz.lav({ indhold: qIndhold, krav: valg.quiz && valg.quiz.krav }, this);
                NK.quiz = this.quiz;
            }
        }

        /* Tegneserien, hvis siden har ruderne og forsoeget en liste
           (laboratoriet/js/tegneserie.js). Ruderne bygges af forsoeget ved
           hver aabning; kravet for at laase op staar i sidens valg. */
        if (NK.el("serie-ruder") && NK.Tegneserie && valg.ruder) {
            this.serie = NK.Tegneserie.lav({
                indhold: (valg.tekster && valg.tekster.serie) || valg.serieIndhold,
                krav: valg.serie && valg.serie.krav,
                ruder: valg.ruder
            }, this);
            NK.serie = this.serie;
        }

        if (NK.el("boble-laerred")) this.bobleL = new NK.Laerred(NK.el("boble-laerred"));

        /* M6: historien fra sidste gang, foer forsoeget saetter sine
           egne ting op (efterStart laeser flagene) */
        this.hentGemt();
        /* M12: skemaet, regnefeltet og guiden - efter hentningen, saa det,
           eleven skrev sidst, staar i felterne */
        if (NK.Regning) this.regning = NK.Regning.lav(this);
        /* K10: skemaet paa plastlommen (lommeskema.js) og reaktionsskemaet
           (reaktionsskema.js) - rammer som regningen, bygget naar siden har
           deres markup, og efter hentningen, saa det opskrevne staar der */
        if (NK.Lommeskema) this.lommeskema = NK.Lommeskema.lav(this);
        if (NK.Reaktionsskema) this.reaktionsskema = NK.Reaktionsskema.lav(this);
        /* K10, tredje session: opgaven om tungtopløselige salte
           (saltopgave.js), en ramme paa samme vilkaar */
        if (NK.Saltopgave) this.saltopgave = NK.Saltopgave.lav(this);

        /* Saa siden kan pilles ved fra konsollen og fra selvtesten */
        NK.Side.nu = this;
        NK.bord = this.etBord || null;
        NK.rum = this.rum || null;
        NK.opdaterPanel = function () { mig.opdaterPanel(); };
        /* M9: grafen foelger panelets bredde */
        window.addEventListener("resize", function () { mig.visGraf(); });
        NK.startForfra = function () { mig.startForfra(); };
        NK.intro = { aabn: function () { mig.aabnIntro(); }, luk: function () { mig.lukOverlay(); } };
        NK.teori = { aabn: function () { mig.aabnTeori(); }, luk: function () { mig.lukOverlay(); } };

        this.bygRumknapper();

        function paa(id, haendelse, fn) {
            var el = NK.el(id);
            if (el) el.addEventListener(haendelse, fn);
        }
        /* valg.forfraHold (ms): knappen skal holdes nede, saa et enkelt klik
           ikke sletter det hele. Uden den virker et klik som altid */
        if (this.valg.forfraHold) this.holdForfra(NK.el("forfraknap"), this.valg.forfraHold);
        else paa("forfraknap", "click", function () { mig.startForfra(); });
        paa("hintknap", "click", function () { mig.visHint(); });
        /* M24: »Gaa til quiz« nederst i forloebet gaar uden om quizzens
           krav. Har siden ingen quiz, staar knappen der ikke. */
        if (NK.el("tilquiz")) NK.el("tilquiz").hidden = !this.quiz;
        paa("tilquiz", "click", function () { if (mig.quiz) mig.quiz.gaaTil(); });
        this.opdaterForloeb();
        paa("lydknap", "click", function () { mig.skiftLyd(); });
        /* M32: panelet foldes med knappen i toplinjens venstre hjoerne */
        paa("foldknap", "click", function () { mig.foldPanel(); });
        /* M33: mundkurven. Kun en side med knappen kan goere ham tavs, og
           knappen foelger med, ogsaa naar femte prik goer det */
        if (NK.el("tavsknap")) {
            if (NK.Kemichael && NK.Kemichael.kanTie) {
                NK.Kemichael.kanTie(function () { mig.visTavs(); });
                paa("tavsknap", "click", function () { mig.skiftTavs(); });
                this.visTavs();
            } else NK.el("tavsknap").hidden = true;
        }
        paa("hjaelpknap", "click", function () { mig.rundvisning(); });
        paa("introknap", "click", function () { mig.aabnIntro(); });
        paa("intro-start", "click", function () { mig.lukOverlay(); });
        paa("intro-rundvisning", "click", function () { mig.rundvisning(); });
        paa("intro", "click", function (e) { if (e.target === this) mig.lukOverlay(); });
        paa("teoriknap", "click", function () { mig.aabnTeori(); });
        paa("teori-aabn", "click", function () { mig.aabnTeori(); });
        paa("teori-luk", "click", function () { mig.lukOverlay(); });
        paa("tilskuere-vis", "change", function () {
            var b = mig.bord();
            b.visTilskuere = !!this.checked;
            mig.opdaterPanel();
        });
        /* Ryst glasset: hold knappen eller tasten R nede. Et klik fra
           tastaturet (Enter/mellemrum paa knappen) ryster et sekund. */
        (function () {
            var rk = NK.el("rystknap");
            if (!rk) return;
            function stop() { var b = mig.bord(); if (b && b.rystValgt) b.rystValgt(false); }
            rk.addEventListener("pointerdown", function (e) {
                var b = mig.bord();
                if (b && b.rystValgt && b.rystValgt(true)) { try { rk.setPointerCapture(e.pointerId); } catch (fejl) { /* intet */ } }
            });
            ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { rk.addEventListener(t, stop); });
            rk.addEventListener("click", function (e) {
                var b = mig.bord();
                if (e.detail === 0 && b && b.rystValgt) b.rystValgt(true, 1);
            });
            document.addEventListener("keyup", function (e) { if (e.key === "r" || e.key === "R") stop(); });
            window.addEventListener("blur", stop);
        }());
        paa("tilskuere-navne", "click", function (e) {
            var k = e.target && e.target.closest ? e.target.closest("button[data-ion]") : null;
            if (!k) return;
            e.preventDefault();
            var b = mig.bord();
            if (b.loeft) b.loeft(k.dataset.ion);
            mig.opdaterPanel();
        });
        paa("teori", "click", function (e) { if (e.target === this) mig.lukOverlay(); });

        if (NK.el("logbog-tekst")) {
            NK.el("logbog-tekst").value = gemt("nk-" + this.navn + "-logbog") || "";
            paa("logbog-tekst", "input", function () { mig.logbogGem(); });
            paa("logbog-noter", "click", function () { mig.logbogNoter(); });
            /* Skraldespanden sidder lige ved krydset (F37), saa den sletter
               foerst ved andet klik inden for tre sekunder */
            paa("logbog-ryd", "click", function () {
                var k = this, felt = NK.el("logbog-tekst");
                if (!felt.value) return;
                if (!k.classList.contains("bekraeft")) {
                    k.classList.add("bekraeft");
                    k.title = "Klik igen for at slette noterne";
                    mig.besked("Klik på skraldespanden igen for at slette noterne.", "advarsel");
                    window.clearTimeout(mig.rydUr);
                    mig.rydUr = window.setTimeout(function () { k.classList.remove("bekraeft"); k.title = "Slet noterne"; }, 3000);
                    return;
                }
                window.clearTimeout(mig.rydUr);
                k.classList.remove("bekraeft");
                k.title = "Slet noterne";
                felt.value = "";
                mig.logbogGem();
            });
            NK.logbog = { noter: function () { mig.logbogNoter(); }, aflaesning: function () { return mig.aflaesning(); } };
        }
        paa("noterknap", "click", function () { mig.skiftNoter(); });
        if (NK.el("noter-faner")) {
            this.vaelgFane("sket");
            paa("fane-sket", "click", function () { mig.vaelgFane("sket"); });
            paa("fane-egne", "click", function () {
                mig.vaelgFane("egne");
                if (NK.el("logbog-tekst")) NK.el("logbog-tekst").focus();
            });
            /* Pilene skifter fane, som i enhver faneliste */
            paa("noter-faner", "keydown", function (e) {
                if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                var til = mig.fane === "sket" ? "egne" : "sket";
                mig.vaelgFane(til);
                NK.el("fane-" + til).focus();
                e.preventDefault();
            });
        }
        paa("noter-luk", "click", function () { mig.skiftNoter(false); });
        paa("noter-lukknap", "click", function () { mig.skiftNoter(false); });
        /* Esc i skrivefeltet lukker ogsaa (tastaturet ser ikke tekstfelter) */
        paa("noter", "keydown", function (e) {
            if (e.key !== "Escape") return;
            mig.skiftNoter(false);
            if (NK.el("noterknap")) NK.el("noterknap").focus();
        });

        document.addEventListener("keydown", function (e) { mig.tastNed(e); });

        this.visLyd();
        v.tilpas();
        this.opdaterPanel();
        this.introFoersteGang();
        /* M6: det skal kunne ses, at man fortsaetter - og hvordan man
           begynder forfra */
        if (this.hentet) {
            var tf = this.forloeb;
            this.besked((valg.tekster && valg.tekster["fortsaet"]) ||
                ("Du fortsætter, hvor du slap: " + tf.nummer() + " af " + tf.trin.length +
                 " trin er gjort. Glassene er stillet op forfra. »Start forfra« begynder helt forfra."), "info", 8);
        }

        /* M39: dele af ét bord (dele.js) - efter hentningen, saa en laas,
           der var aaben, er det igen, og foer forsoegets egne ting */
        if (valg.dele && NK.Dele) {
            this.dele = NK.Dele.lav(this, valg.dele);
            if (this.dele) this.dele.start();
        }
        NK.dele = this.dele || null;

        if (valg.efterStart) valg.efterStart.call(this, this);

        window.requestAnimationFrame(function (ts) {
            mig.sidsteTid = ts;
            window.requestAnimationFrame(function (t) { mig.loekke(t); });
        });
    };

    NK.Side = {
        Side: Side,
        nu: null,
        start: function (valg) {
            var side = new Side(valg);
            function gaa() { side.start(); }
            if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", gaa);
            else gaa();
            return side;
        }
    };
}());
