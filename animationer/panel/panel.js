/* =====================================================================
   panel/panel.js - animationspanelet (samling_alt.html), 28. nov. 2026
   ---------------------------------------------------------------------
   Afløser det gamle panel med to lag sidemenuer (udkast 3 af tre, valgt af
   Niels 28. nov. 2026). Startsiden er et bibliotek med alle animationer og
   en søgning. En åben animation fylder hele skærmen; knappen i hjørnet
   åbner en skuffe med kapitlets animationer, link og feedback.

   Indholdet står i panel/menu.js. Adresser, der skal blive ved med at virke:
     samling_alt.html?emne=afstemning#kugler  en animation (fanen følger med); koden er
                                       mappens navn (kemi C fra 4. dec., kemi B fra 10. dec. 2026)
     kemiformler.dk/a/afstemning       kort adresse: a/afstemning.html (lav_korte_links.js) med
                                       animationens titel, ellers 404.html i roden (a/b5-1 -> b5.1)
     samling_alt.html?side=kemi-c-filer/samling_c7.html   et kapitel
     samling_alt.html?kapitel=c7       et kapitel (kort form)
     samling_alt.html?niveau=b         kemi B (samling_alt_b.html sender hertil)

   Forrige og næste animation (9. dec. 2026, Niels: "en genvej til at gå videre til
   næste animation", "der skal være en tilbageknap"): ‹ og › sidder fast på
   hjørneknappen (☰‹›), og slutkortet i animationer på faelles/opgavemotor.js får
   "Næste animation" via window.NK_PANEL. Logoet foran animationens titel (h1 > .ikon)
   vises ikke (Niels 8. dec. 2026: "logoet skal forsvinde"). Det gælder kun en side
   med knapperne (kemipanelet); historiepanelet er uændret.

   Historiepanelet (samling_alt_historie.html, 7. dec. 2026) bruger samme kode.
   Dets indhold og indstillinger står i panel/menu_historie.js (window.PANEL_KONFIG).
   Uden PANEL_KONFIG er det kemipanelet.
   ===================================================================== */
(function () {
    'use strict';
    var FEEDBACK_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxgfp2af0Zf9QL15s8E6FtsYOCrKh8rRZcjRY_cMh6MCgaEZVfRr2a3CDts29EB6CRQug/exec';
    var D = window.PANEL_MENU;
    var K = window.PANEL_KONFIG || {};
    var KEMI = !window.PANEL_KONFIG;
    var NIVEAUER = K.niveauer || ['C', 'B'];
    var NIVEAUNAVN = K.niveaunavn || { C: 'Kemi C', B: 'Kemi B' };
    var NIVEAUMAERKE = K.niveaumaerke || { C: '', B: '(beta)' };
    var SIDE = K.side || 'samling_alt.html';
    function overskrift(n) { return K.titel || 'Animationer til kemi ' + n; }
    var LABORATORIET = ['knaldgas', 'kobber_dibrom', 'substitution', 'fedt_i_chips', 'jern_i_staaluld', 'jernthiocyanat', 'blyiodid'];
    var TITEL = document.title;
    var $ = function (id) { return document.getElementById(id); };

    function esc(s) {
        return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    }
    function kode(kap) { return /^[cb]\d/i.test(kap.kode) ? kap.kode.toUpperCase() : kap.kode.charAt(0).toUpperCase() + kap.kode.slice(1); }
    function erKapitel(kap) { return /^[cb]?\d/i.test(kap.kode); }
    function nr(a, i) { return a.nr || String(i + 1); }

    // ---------- Adressen ----------
    function find(emne) {
        if (!emne) return null;
        emne = emne.toLowerCase();
        var res = null;
        NIVEAUER.forEach(function (n) {
            D[n].forEach(function (kap, k) {
                kap.animationer.forEach(function (a, i) { if (!res && a.emne.toLowerCase() === emne) res = { niveau: n, k: k, a: i }; });
            });
        });
        if (res) return res;
        if (!KEMI) {
            // Ukendt emne i historie: vis kapitlet (2.3b.7 -> 2.3b)
            var h = emne.match(/^(\d+\.\d+[a-z]?)/);
            return h ? kapitelMedKode(NIVEAUER[0], h[1]) : null;
        }
        // Ukendt emne: vis kapitlet, som det gamle panel gjorde (c7.9 -> C7)
        if (/\.byg$/.test(emne)) return kapitelMedKode(emne.charAt(0) === 'b' ? 'B' : 'C', 'byg');
        var m = emne.match(/^([cb])(\d+)/);
        if (m) return kapitelMedKode(m[1].toUpperCase(), m[1] + m[2]);
        if (/^spil/.test(emne)) return kapitelMedKode('C', 'spil');
        return null;
    }
    function kapitelMedKode(n, k) {
        var res = null;
        D[n].forEach(function (kap, i) { if (!res && kap.kode.toLowerCase() === k.toLowerCase()) res = { niveau: n, k: i, a: -1 }; });
        return res;
    }
    function kapitelFraSide(side) {
        var fil = side.split('/').pop().split('?')[0], res = null;
        NIVEAUER.forEach(function (n) {
            D[n].forEach(function (kap, k) { if (!res && kap.side.split('/').pop() === fil) res = { niveau: n, k: k, a: -1 }; });
        });
        return res;
    }
    function laesAdresse() {
        var p = new URLSearchParams(location.search);
        var emne = p.get('emne');
        // Gamle adresser, der skal blive ved med at virke. Fra 10. dec. 2026 er alle koder
        // animationens mappenavn (afstemning, reaktionshastighed), også i kemi B, så de ikke skal
        // ændres, når animationer flyttes. Nummeret i panelet er bogens afsnit (nr i menu.js).
        // Kemi B's koder b<kapitel>.<plads> fra 28. nov. 2026 sendes videre til den animation, de
        // pegede på 28. nov.-10. dec.; de ældre b-koder fra før 28. nov. kan derfor ikke alle følges.
        var GAMMEL = {
            // Kemi B's koder fra 28. nov. 2026
            'b1.1': 'reaktionshastighed', 'b1.2': 'energiprofilen', 'b1.3': 'katalyse_h2o2', 'b1.4': 'thiosulfat',
            'b2.1': 'ligevaegtsloven', 'b2.2': 'ikke_ligevaegt_og_indgreb', 'b2.3': 'indgreb_i_ligevaegte',
            'b2.4': 'ligevaegtsberegninger', 'b2.5': 'jernthiocyanat', 'b2.6': 'ligevaegt_simulation',
            'b2.7': 'rumfang_og_fortynding', 'b2.8': 'blyiodid',
            'b3.1': 'navngivning', 'b3.2': 'intermolekylaere_bindinger', 'b3.3': 'isomerjagten',
            'b3.4': 'geometrisk_isomeri', 'b3.5': 'spejlbilledeisomeri',
            'b4.1': 'organiske_navne', 'b4.2': 'estersyntese', 'b4.3': 'dnph_og_tollens', 'b4.4': 'oxidation_af_alkoholer',
            'b4.5': 'organisk_syntese', 'b4.6': 'tegnebraet_b', 'b4.7': 'spil_organiske_grupper_b', 'b4.8': 'syntesemester',
            'b5.1': 'absorptionsspektre', 'b5.2': 'lambert_beer', 'b5.3': 'spektrofotometri', 'b5.4': 'spektroskopiopgaver',
            'b6.1': 'syrestyrke', 'b6.2': 'ph_i_syrer_og_baser', 'b6.3': 'titreringssimulator',
            'b7.1': 'ringslutning', 'b7.2': 'polysaccharider', 'b7.3': 'aminosyrer', 'b7.4': 'proteiner',
            'b8.1': 'log_p_og_log_d', 'b8.2': 'tlc',
            'b1.byg': 'byg_figuren_b1', 'b2.byg': 'byg_figuren_b2', 'b3.byg': 'byg_figuren_b3', 'b4.byg': 'byg_figuren_b4',
            'b5.byg': 'byg_figuren_b5', 'b6.byg': 'byg_figuren_b6', 'b7.byg': 'byg_figuren_b7', 'b8.byg': 'byg_figuren_b8',
            // Endnu ældre kemi B-koder (okt.-nov. 2026)
            'b9.1': 'absorptionsspektre',
            'b9.2': 'spektrofotometri',
            'b9.3': 'lambert_beer',
            'b9.4': 'spektrofotometri',
            'b9.5': 'spektroskopiopgaver',
            'b2.indgreb': 'ikke_ligevaegt_og_indgreb',
            'b4': 'intermolekylaere_bindinger',
            'b6geo': 'geometrisk_isomeri',
            'b6spejl': 'spejlbilledeisomeri',
            'b5navne': 'organiske_navne',
            'b5ester': 'estersyntese',
            'b5dnph': 'dnph_og_tollens',
            'b5oxid': 'oxidation_af_alkoholer',
            'eb5': 'organisk_syntese',
            'b.spil.organiske': 'spil_organiske_grupper_b',
            'b7.10': 'ringslutning',
            'b7.7': 'aminosyrer',
            'b7.8': 'proteiner',
            'b8.4': 'log_p_og_log_d',
            'b8.6': 'tlc',
            // Kemi C's kapitel 2 fik mappens navn som kode 10. dec. 2026 (c2.4 efter sin gennemgang samme aften)
            'c2.2': 'saltbygger',
            'c2.4': 'faeldningsreaktioner',
            'c2.3': 'kemikalielageret',
            'c2.5': 'faeldning',
            'c2.6': 'kobber_dibrom',
            'c2.7': 'blyiodid',
            'c2.byg': 'byg_figuren_c2',
            // Kemi C fik 4. dec. 2026 mappens navn som kode
            'c1.1': 'atombygger',
            'c1.2': 'grundstofudstilling',
            'c1.3': 'knaldgas',
            'c1.4': 'afstemning',
            // Salt i vand fik sin mappe uden nummer 8. dec. 2026 og står efter Kemikalielageret (C 2.4)
            'c2.1': 'salt_i_vand',
            'c3.1': 'elektronprikformler',
            'c3.2': 'rumlig_opbygning',
            'c3.3': 'polaere_molekyler',
            // Blandbarhed er i fryseren (10. dec. 2026): links til den viser Vand eller heptan, indtil den tages frem igen.
            'blandbarhed': 'vand_eller_heptan',
            'c3.4': 'vand_eller_heptan',
            'c3.5': 'vand_eller_heptan',
            'c4.1': 'kogepunkt',
            'c4.2': 'zigzagformler',
            'c4.forbraending': 'forbraending',
            'c4.addition': 'addition_og_plastik',
            'c4.alkoholer': 'alkoholer_og_syrer',
            'c4.4': 'fedtstoffer',
            'c4.5': 'umaettet_fedt',
            'c4.6': 'substitution',
            'c4.7': 'fedt_i_chips',
            'c4.3': 'tegnebraet',
            'c5.1': 'molarmasse',
            'c5.2': 'stofmaengde',
            'c5.mol': 'et_mol',
            'c5.3': 'stofmaengdeberegning',
            'c5.4': 'aekvivalente_maengder',
            'c5.5': 'maengdeberegning',
            'c5.6': 'idealgasligningen',
            'c5.7': 'natron',
            'c5.8': 'staaluld',
            'c5.9': 'lightergas',
            'c5.10': 'betydende_cifre',
            'c6.1': 'koncentration',
            'c6.2': 'formel_og_aktuel',
            'c6.3': 'mohrtitrering',
            'c7.1': 'syrebasereaktioner',
            'c7.staerke': 'staerke_og_svage_syrer',
            'c7.2': 'ph_skalaen',
            'c7.3': 'ph_beregninger',
            'c7.4': 'titrering_eddike',
            'c8.redox': 'redoxreaktioner',
            'c8.1': 'spaendingsraekken',
            'c8.2': 'oxidationstal',
            'c8.3': 'redoxafstemning',
            'c8.4': 'kaliumpermanganat',
            'c8.5': 'jern_i_staaluld',
            'c8.6': 'korrosion',
            'spil.pacman': 'spil_pacman',
            'spil.million': 'spil_million',
            'spil.jeopardy': 'spil_jeopardy',
            'spil.organiske': 'spil_organiske_grupper',
            'spil.hangman': 'spil_syregalgen',
            'spil.iontetris': 'spil_iontetris',
            'spil.lykkehjul': 'spil_lykkehjul',
            'spil.escaperoom': 'spil_escaperoom',
            'spil.kemikort': 'spil_kemikort',
            'spil.kemihammer': 'spil_kemihammer',
            'c1.byg': 'byg_figuren_c1',
            'c3.byg': 'byg_figuren_c3',
            'c4.byg': 'byg_figuren_c4',
            'c5.byg': 'byg_figuren_c5',
            'c6.byg': 'byg_figuren_c6',
            'c7.byg': 'byg_figuren_c7',
            'c8.byg': 'byg_figuren_c8',
            'c6.addition': 'addition_og_plastik'
        };
        if (emne && GAMMEL[emne.toLowerCase()]) emne = GAMMEL[emne.toLowerCase()];
        // Laboratorieøvelserne har deres eget panel (Niels 26. dec. 2026): gamle links føres derhen
        if (KEMI && emne && LABORATORIET.indexOf(emne.toLowerCase()) >= 0) location.replace('../laboratorium/#' + emne.toLowerCase());
        var kap = p.get('kapitel');
        var fund = emne ? find(emne)
            : p.get('side') ? kapitelFraSide(p.get('side'))
            : kap ? NIVEAUER.reduce(function (r, n) { return r || kapitelMedKode(n, kap); }, null) : null;
        var niveau = (p.get('niveau') || '').toUpperCase();
        if (NIVEAUER.indexOf(niveau) === -1) niveau = NIVEAUER[0];
        if (fund) return { niveau: fund.niveau, k: fund.k, a: fund.a, fane: location.hash };
        return { niveau: niveau, k: -1, a: -1, fane: '' };
    }
    function link(niveau, k, a) {
        var url = new URL(SIDE, location.href);
        if (a >= 0) url.search = '?emne=' + encodeURIComponent(D[niveau][k].animationer[a].emne);
        else if (k >= 0) url.search = '?kapitel=' + encodeURIComponent(D[niveau][k].kode.toLowerCase());
        else if (niveau !== NIVEAUER[0]) url.search = '?niveau=' + niveau.toLowerCase();
        return url.href;
    }

    var tilstand = laesAdresse();
    var skK = 0;             // kapitlet, skuffen viser
    var sidst = null;        // den sidst åbnede animation, markeres i biblioteket
    function kapitler() { return D[tilstand.niveau]; }

    // ---------- Biblioteket ----------
    function tegnNiveau() {
        // Skiftet står kun i biblioteket, ikke over en animation, så et almindeligt klik er nok (28. nov. 2026)
        // Har panelet kun ét niveau (historie), står der intet skift
        $('niveau').style.display = NIVEAUER.length < 2 ? 'none' : '';
        $('niveau').innerHTML = NIVEAUER.length < 2 ? '' : NIVEAUER.map(function (n) {
            var valgt = n === tilstand.niveau;
            return '<button type="button" class="' + (valgt ? 'valgt' : '') + '" data-n="' + n + '"' + (valgt ? ' aria-current="true"' : '') + '>' +
                NIVEAUNAVN[n] + (NIVEAUMAERKE[n] ? ' <small>' + NIVEAUMAERKE[n] + '</small>' : '') + '</button>';
        }).join('');
        $('titel').textContent = overskrift(tilstand.niveau);
    }
    $('niveau').addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (b && b.dataset.n !== tilstand.niveau) skiftNiveau(b.dataset.n);
    });
    function tegnBibliotek() {
        $('kapnav').innerHTML = kapitler().map(function (kap, k) {
            return '<li><a href="#kap' + k + '" data-k="' + k + '"><span class="kode">' + esc(kode(kap)) + '</span><span class="navn">' + esc(kap.navn) + '</span></a></li>';
        }).join('') + (KEMI ? '<li>' + novo('paa-lyst') + '</li>' : '');
        $('sektioner').innerHTML = kapitler().map(function (kap, k) {
            return '<section class="sektion" id="kap' + k + '" data-k="' + k + '"><h2><span class="kode">' + esc(kode(kap)) + '</span>' + esc(kap.navn) + '</h2>' +
                '<p class="om">' + esc(kap.beskrivelse) + '</p><div class="fliser">' +
                kap.animationer.map(function (a, i) {
                    return '<button type="button" class="flise" data-k="' + k + '" data-a="' + i + '"><span class="flise-hoved"><span class="nr">' + esc(nr(a, i)) + '</span>' +
                        '<span>' + esc(a.navn) + '</span></span><p>' + esc(a.beskrivelse) + '</p></button>';
                }).join('') + '</div></section>';
        }).join('');
        $('soeg').value = '';
        $('intet').style.display = 'none';
        foelgKapitel();
    }
    $('sektioner').addEventListener('click', function (e) {
        var f = e.target.closest('.flise');
        if (f) aabenAnimation(+f.dataset.k, +f.dataset.a, '', true);
    });
    $('kapnav').addEventListener('click', function (e) {
        var a = e.target.closest('a[data-k]'); if (!a) return;
        e.preventDefault();
        var s = $('kap' + a.dataset.k); if (s) s.scrollIntoView({ behavior: 'smooth' });
    });

    // Kapitlet, man er nået til, lyser op i listen til venstre
    var obs;
    function foelgKapitel() {
        if (!('IntersectionObserver' in window)) return;
        if (obs) obs.disconnect();
        obs = new IntersectionObserver(function (poster) {
            poster.forEach(function (p) {
                if (!p.isIntersecting) return;
                document.querySelectorAll('.kapnav a').forEach(function (a) { a.classList.toggle('her', a.dataset.k === p.target.dataset.k); });
            });
        }, { rootMargin: '-10% 0px -80% 0px' });
        document.querySelectorAll('.sektion').forEach(function (s) { obs.observe(s); });
    }

    // Søgning i navn og beskrivelse (store/små bogstaver og accenter er ligegyldige)
    function normal(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
    $('soeg').addEventListener('input', function () {
        var q = normal(this.value.trim()), antal = 0;
        document.querySelectorAll('.sektion').forEach(function (sek) {
            var kap = kapitler()[sek.dataset.k], synlige = 0;
            var iKapitel = q && normal(kode(kap) + ' ' + kap.navn).indexOf(q) !== -1;
            sek.querySelectorAll('.flise').forEach(function (f) {
                var a = kap.animationer[f.dataset.a];
                var match = !q || iKapitel || normal(a.navn + ' ' + a.beskrivelse).indexOf(q) !== -1;
                f.style.display = match ? '' : 'none';
                if (match) synlige++;
            });
            sek.style.display = synlige ? '' : 'none';
            antal += synlige;
        });
        $('intet').style.display = antal ? 'none' : 'block';
        $('intet').textContent = 'Ingen animationer' + (NIVEAUER.length > 1 ? ' i ' + NIVEAUNAVN[tilstand.niveau].toLowerCase() : '') + ' passer til "' + this.value.trim() + '".';
    });

    // ---------- Skuffen over animationen ----------
    function tegnSkuffe() {
        $('skChips').innerHTML = kapitler().map(function (kap, k) {
            return '<button type="button" class="' + (k === skK ? 'valgt' : '') + (k === tilstand.k ? ' her' : '') + '" data-k="' + k + '" title="' + esc(kap.navn) + '">' + esc(kode(kap)) + '</button>';
        }).join('');
        var kap = kapitler()[skK];
        $('skKapTitel').textContent = kode(kap) + ' ' + kap.navn;
        $('skListe').innerHTML = kap.animationer.map(function (a, i) {
            var aktiv = skK === tilstand.k && i === tilstand.a;
            return '<li><button type="button" class="' + (aktiv ? 'aktiv' : '') + '" data-a="' + i + '"' + (aktiv ? ' aria-current="true"' : '') + '>' +
                '<span class="linje"><span class="nr">' + esc(nr(a, i)) + '</span>' + esc(a.navn) + '</span><span class="besk">' + esc(a.beskrivelse) + '</span></button></li>';
        }).join('');
    }
    $('skChips').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { skK = +b.dataset.k; tegnSkuffe(); } });
    $('skListe').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) aabenAnimation(skK, +b.dataset.a, '', true); });
    function skuffe(til) {
        if (til) { skK = tilstand.k; tegnSkuffe(); }
        document.body.classList.toggle('skuffe-aaben', til);
        $('hjoerne').setAttribute('aria-expanded', til);
        if (til) setTimeout(function () { var b = $('skListe').querySelector('.aktiv') || $('skListe').querySelector('button'); if (b) b.focus(); }, 60);
    }
    $('hjoerne').onclick = function () { skuffe(true); };
    $('slor').onclick = $('skLuk').onclick = function () { skuffe(false); $('hjoerne').focus(); };
    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if ($('fbOverlay').classList.contains('vis')) lukFeedback();
        else if (document.body.classList.contains('skuffe-aaben')) { skuffe(false); $('hjoerne').focus(); }
    });

    // ---------- Fuld skærm med F (Niels 9. dec. 2026: "ligesom slides") ----------
    // Hele panelet går i fuld skærm, så ☰‹›🔗 stadig kan bruges; F igen eller Esc går ud.
    // Kun når en animation er åben, og ikke når man skriver i et felt. Animationer, der
    // selv bruger F, er undtaget (Fældning skifter side med F i bonusdelen).
    var EGEN_F = { 'faeldning': 1 };
    function tastF(e) {
        if ((e.key !== 'f' && e.key !== 'F') || e.ctrlKey || e.altKey || e.metaKey || e.repeat || e.defaultPrevented) return;
        if (!KEMI || !document.fullscreenEnabled || !document.body.classList.contains('viser-animation')) return;
        if ($('fbOverlay').classList.contains('vis') || document.body.classList.contains('skuffe-aaben')) return;
        var t = e.target;
        if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
        var a = tilstand.a >= 0 ? D[tilstand.niveau][tilstand.k].animationer[tilstand.a] : null;
        if (a && EGEN_F[a.emne]) return;
        e.preventDefault();
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen().catch(function () { /* ikke tilladt her */ });
    }
    document.addEventListener('keydown', tastF);

    // ---------- Åbn og luk ----------
    // Animationen får altid klassen samling-fuld, så den giver plads til hjørneknappen.
    // En ny iframe hver gang, så browserens tilbageknap ikke bladrer i gamle animationer.
    function nytVindue(src) {
        var gl = $('vindue');
        var ny = document.createElement('iframe');
        ny.id = 'vindue';
        ny.title = 'Animation';
        ny.setAttribute('allow', 'clipboard-write; fullscreen');
        ny.addEventListener('load', function () {
            try {
                ny.contentDocument.documentElement.classList.add('samling-fuld');
                if (PILE) giPlads(ny.contentDocument);
                ny.contentWindow.addEventListener('keydown', tastF);   // tasterne havner i animationen
            } catch (e) { /* åbnet fra harddisken */ }
        });
        if (src) ny.src = src;
        gl.parentNode.replaceChild(ny, gl);
        return ny;
    }
    function aabenAnimation(k, a, fane, gem) {
        var anim = kapitler()[k].animationer[a];
        tilstand.k = k; tilstand.a = a;
        sidst = { niveau: tilstand.niveau, k: k, a: a };
        var sti = anim.sti;
        if (fane && sti.indexOf('#') === -1) sti += fane;
        nytVindue(sti);
        document.body.classList.add('viser-animation');
        document.title = anim.navn + ' · ' + TITEL;
        if (PILE) tegnNaeste();
        skuffe(false);
        if (gem) history.pushState({ panel: 1 }, '', link(tilstand.niveau, k, a));
        setTimeout(function () { try { $('vindue').focus(); } catch (e) {} }, 0);
    }
    function visBibliotek(gem, kapitel) {
        // Biblioteket står ved kapitlet fra adressen, ellers ved den animation, man kom fra
        var k = kapitel !== undefined && kapitel >= 0 ? kapitel : tilstand.k;
        tilstand.k = -1; tilstand.a = -1;
        nytVindue(null);
        document.body.classList.remove('viser-animation');
        document.title = TITEL;
        skuffe(false);
        markerSidst();
        if (gem) history.pushState({ panel: 1 }, '', link(tilstand.niveau, -1, -1));
        if (k >= 0) { var s = $('kap' + k); if (s) s.scrollIntoView(); } else window.scrollTo(0, 0);
    }
    function markerSidst() {
        document.querySelectorAll('.flise.sidst').forEach(function (f) { f.classList.remove('sidst'); });
        if (sidst && sidst.niveau === tilstand.niveau) {
            var f = document.querySelector('.flise[data-k="' + sidst.k + '"][data-a="' + sidst.a + '"]');
            if (f) f.classList.add('sidst');
        }
    }
    $('tilBibliotek').onclick = function () { visBibliotek(true); };

    function skiftNiveau(n) {
        tilstand.niveau = n;
        history.replaceState({ panel: 1 }, '', link(n, -1, -1));
        tegnNiveau(); tegnBibliotek();
        window.scrollTo(0, 0);
    }

    // Browserens tilbage- og fremknap
    window.addEventListener('popstate', function () {
        var ny = laesAdresse();
        if (ny.niveau !== tilstand.niveau) { tilstand.niveau = ny.niveau; tegnNiveau(); tegnBibliotek(); }
        if (ny.a >= 0) aabenAnimation(ny.k, ny.a, ny.fane, false);
        else visBibliotek(false, ny.k);
    });

    // ---------- Forrige og næste animation: ‹ og › ved hjørneknappen ----------
    // Forrige/næste animation i samme kapitel; ved kapitlets ende den første (eller
    // sidste) i nabokapitlet. Kun mellem rigtige kapitler, ikke ind i Spil eller
    // Byg figuren.
    var PILE = !!$('naesteKnap');   // kun kemipanelet har knapperne
    var EKSTRA = $('linkTop') ? 97 : 64;   // så meget bredere hjørnet ☰‹›🔗 er end ☰ alene (px)
    function nabo(r) {       // r = 1 (næste) eller -1 (forrige)
        var kap = kapitler(), k = tilstand.k, a = tilstand.a;
        if (k < 0 || a < 0) return null;
        if (a + r >= 0 && a + r < kap[k].animationer.length) return { k: k, a: a + r, nytKapitel: false };
        if (!erKapitel(kap[k])) return null;
        for (var j = k + r; j >= 0 && j < kap.length; j += r) {
            if (!erKapitel(kap[j])) return null;
            var n = kap[j].animationer.length;
            if (n) return { k: j, a: r > 0 ? 0 : n - 1, nytKapitel: true };
        }
        return null;
    }
    function naboInfo(r) {
        var n = nabo(r);
        if (!n) return null;
        var kap = kapitler()[n.k];
        return { navn: kap.animationer[n.a].navn, nytKapitel: n.nytKapitel,
                 kapitel: (erKapitel(kap) ? kode(kap) + ' ' : '') + kap.navn };
    }
    function naesteInfo() { return naboInfo(1); }
    function gaaTil(r) {
        var n = nabo(r);
        if (n) aabenAnimation(n.k, n.a, '', true);
    }
    function gaaTilNaeste() { gaaTil(1); }
    function tegnNaeste() {
        [[1, 'naeste', 'Næste'], [-1, 'forrige', 'Forrige']].forEach(function (t) {
            var i = naboInfo(t[0]), knap = $(t[1] + 'Knap');
            knap.setAttribute('aria-disabled', i ? 'false' : 'true');
            knap.setAttribute('aria-label', i ? t[2] + ' animation: ' + i.navn : 'Ingen ' + t[2].toLowerCase() + ' animation');
            $(t[1] + 'Navn').innerHTML = i
                ? '<span class="nn-over">' + (i.nytKapitel ? t[2] + ' kapitel · ' + esc(i.kapitel) : t[2] + ' animation') + '</span>' +
                  '<span class="nn-navn">' + esc(i.navn) + '</span>'
                : '<span class="nn-navn">' + (t[0] > 0 ? 'Det var den sidste animation' : 'Det er den første animation') + '</span>';
        });
    }
    if (PILE) {
        $('naesteKnap').onclick = function () { this.blur(); gaaTil(1); };
        $('forrigeKnap').onclick = function () { this.blur(); gaaTil(-1); };
        // Animationen (slutkortet i faelles/opgavemotor.js) spørger her efter næste animation
        window.NK_PANEL = { naeste: naesteInfo, gaaTilNaeste: gaaTilNaeste };
    }

    // Animationerne giver selv plads til ☰ (.samling-fuld .top { padding-left: 56px; }
    // og lignende). Panelet gør pladsen EKSTRA px større i alle de regler, så ingen
    // animation skal rettes, og nye animationer følger reglen, som den står.
    // Animationer med faelles/skala.js skalerer hele siden ned (NK_SKALA < 1); pladsen
    // ganges derfor med 1/NK_SKALA, så den er lige bred på skærmen.
    function giPlads(doc) {
        var win = doc.defaultView;
        function skala() { doc.documentElement.style.setProperty('--nk-hjoerne', String(1 / (win.NK_SKALA || 1))); }
        skala();
        win.addEventListener('resize', skala);
        // Logoet foran titlen vises ikke i panelet (Niels 8. dec. 2026)
        var st = doc.createElement('style');
        st.textContent = 'h1 > .ikon { display: none !important; }';
        (doc.head || doc.documentElement).appendChild(st);
        function ret(regler) {
            for (var i = 0; i < regler.length; i++) {
                var r = regler[i];
                if (r.cssRules && !r.selectorText) { ret(r.cssRules); continue; }   // @media
                if (!r.selectorText || r.selectorText.indexOf('samling-fuld') < 0 || r.style.naesteRettet) continue;
                ['padding-left', 'left'].forEach(function (e) {
                    var v = r.style.getPropertyValue(e);
                    if (v) r.style.setProperty(e, 'calc((' + v + ' + ' + EKSTRA + 'px) * var(--nk-hjoerne, 1))', r.style.getPropertyPriority(e));
                });
                r.style.naesteRettet = true;
            }
        }
        for (var i = 0; i < doc.styleSheets.length; i++) {
            try { ret(doc.styleSheets[i].cssRules); } catch (e) { /* fremmed stilark */ }
        }
    }

    // ---------- Kopiér link ----------
    // I kemipanelet kopieres den korte adresse kemiformler.dk/a/afstemning (b5.1 -> a/b5-1).
    // Det er en lille side med animationens titel, lavet af panel/lav_korte_links.js, så
    // Lectio og andre viser animationens navn og ikke "Kemi-animationer" (9. dec. 2026).
    function kopierLink(vist) {
        var tekst = link(tilstand.niveau, tilstand.k, tilstand.a);
        var a = tilstand.a >= 0 ? D[tilstand.niveau][tilstand.k].animationer[tilstand.a] : null;
        if (KEMI && a) tekst = 'https://kemiformler.dk/a/' + a.emne.toLowerCase().replace(/\./g, '-');
        function manuelt() { window.prompt('Kopiér linket manuelt (Ctrl+C):', tekst); }
        try { navigator.clipboard.writeText(tekst).then(vist).catch(manuelt); } catch (e) { manuelt(); }
    }
    var FLUEBEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
    $('linkKnap').onclick = function () {
        var knap = this;
        kopierLink(function () {
            var gl = knap.innerHTML;
            knap.classList.add('kopieret');
            knap.innerHTML = FLUEBEN + '<span>Kopieret</span>';
            setTimeout(function () { knap.classList.remove('kopieret'); knap.innerHTML = gl; }, 1400);
        });
    };
    // Linkknappen i toppen, til højre for ‹› (Niels 9. dec. 2026)
    if ($('linkTop')) $('linkTop').onclick = function () {
        var knap = this, seddel = $('linkTopNavn');
        knap.blur();
        kopierLink(function () {
            var gl = knap.innerHTML;
            knap.classList.add('kopieret');
            knap.innerHTML = FLUEBEN;
            seddel.innerHTML = '<span class="nn-navn">Linket er kopieret</span>';
            seddel.classList.add('vis');
            clearTimeout(knap.tid);
            knap.tid = setTimeout(function () {
                knap.classList.remove('kopieret'); knap.innerHTML = gl;
                seddel.classList.remove('vis');
                seddel.innerHTML = '<span class="nn-navn">Kopiér link til animationen</span>';
            }, 1600);
        });
    };

    // ---------- Feedback ----------
    // Formularen vælger selv den åbne animation. Vælger eleven noget andet,
    // bliver det stående, til en anden animation åbnes (som i det gamle panel).
    var fb = { niveau: null, liste: null, sidst: null };
    function feedbackKapitler(niveau) {
        var liste = D[niveau].map(function (kap) {
            return { navn: (K.feedbackForan || '') + (erKapitel(kap) ? kode(kap) + ': ' + kap.navn : kap.navn),
                     animationer: kap.animationer.map(function (a, i) { return nr(a, i) + '. ' + a.navn; }) };
        });
        liste.push({ navn: (K.feedbackForan || '') + 'Generelt (ikke et bestemt kapitel)', animationer: [] });
        return liste;
    }
    function fyldAnimationer() {
        var kap = fb.liste[$('fbKap').value];
        $('fbAnim').innerHTML = '<option value="">' + (kap.animationer.length ? 'Generelt om kapitlet' : 'Hele siden generelt') + '</option>' +
            kap.animationer.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('');
    }
    function tegnTal() {
        var n = $('fbTekst').value.trim().length;
        $('fbTal').textContent = '(' + n + ' tegn, mindst 20)';
        $('fbTal').classList.toggle('for-kort', n > 0 && n < 20);
    }
    function aabenFeedback() {
        if (fb.niveau !== tilstand.niveau) {
            fb.niveau = tilstand.niveau;
            fb.liste = feedbackKapitler(tilstand.niveau);
            $('fbKap').innerHTML = fb.liste.map(function (kap, i) { return '<option value="' + i + '">' + esc(kap.navn) + '</option>'; }).join('');
            fb.sidst = null;
        }
        var noegle = tilstand.niveau + '/' + tilstand.k + '/' + tilstand.a;
        if (noegle !== fb.sidst) {
            $('fbKap').value = tilstand.k >= 0 ? tilstand.k : fb.liste.length - 1;
            fyldAnimationer();
            if (tilstand.a >= 0) $('fbAnim').selectedIndex = tilstand.a + 1;
            fb.sidst = noegle;
        }
        $('fbStatus').textContent = ''; $('fbStatus').className = 'fb-status';
        $('fbOverlay').classList.add('vis');
        setTimeout(function () { $('fbTekst').focus(); }, 50);
    }
    function lukFeedback() { $('fbOverlay').classList.remove('vis'); }
    function sendFeedback() {
        var st = $('fbStatus'), tekst = $('fbTekst').value.trim();
        st.className = 'fb-status';
        if (tekst.length < 20) {
            st.textContent = 'Feedbacken skal være mindst 20 tegn (den er lige nu ' + tekst.length + ' tegn).';
            st.classList.add('fejl'); return;
        }
        var data = new URLSearchParams();
        data.append('kapitel', fb.liste[$('fbKap').value].navn);
        data.append('animation', $('fbAnim').value || '(generelt)');
        data.append('navn', $('fbNavn').value.trim() || '(anonym)');
        data.append('feedback', tekst);
        var knap = $('fbSend');
        knap.disabled = true; st.textContent = 'Sender...';
        fetch(FEEDBACK_SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: data }).then(function () {
            st.textContent = 'Tak for din feedback!'; st.classList.add('ok');
            setTimeout(function () {
                $('fbTekst').value = ''; $('fbNavn').value = '';
                tegnTal(); knap.disabled = false; lukFeedback(); st.textContent = ''; st.className = 'fb-status';
            }, 1500);
        }).catch(function () {
            st.textContent = 'Der skete en fejl. Tjek internetforbindelsen, og prøv igen.';
            st.classList.add('fejl'); knap.disabled = false;
        });
    }
    $('fbOverlay').addEventListener('mousedown', function (e) { if (e.target === this) lukFeedback(); });
    $('fbLuk').onclick = $('fbAnnuller').onclick = lukFeedback;
    $('fbKap').onchange = fyldAnimationer;
    $('fbTekst').oninput = tegnTal;
    $('fbSend').onclick = sendFeedback;
    $('fbKnap').onclick = $('fbFod').onclick = aabenFeedback;

    // ---------- Novo Nordisk Fonden ----------
    // Logoet er hentet fra fondens presseside ("Logoer - til ekstern brug", 28. nov. 2026).
    // Blåt på lys baggrund, hvidt på mørk. Fonden har det kun på engelsk.
    function novo(klasse) {
        var fil = klasse === 'paa-lyst' ? 'panel/novo_nordisk_fonden_blaa.png' : 'panel/novo_nordisk_fonden_hvid.png';
        return '<div class="novo ' + (klasse || '') + '"><span>Udviklet med støtte fra</span>' +
            '<img class="novo-logo" src="' + fil + '" alt="Novo Nordisk Fonden" width="150" height="29"></div>';
    }
    // Kun kemi-animationerne er udviklet med støtte fra fonden
    if (KEMI) {
        $('novoFod').innerHTML = novo('paa-lyst');
        $('novoSkuffe').innerHTML = novo();
    }

    // ---------- Start ----------
    // Panelet styrer selv, hvor biblioteket står, når man går tilbage
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    history.replaceState({ panel: 1 }, '', location.href);
    tegnNiveau(); tegnBibliotek();
    if (tilstand.a >= 0) aabenAnimation(tilstand.k, tilstand.a, tilstand.fane, false);
    else if (tilstand.k >= 0) { var k0 = tilstand.k; tilstand.k = -1; setTimeout(function () { var s = $('kap' + k0); if (s) s.scrollIntoView(); }, 0); }
})();
