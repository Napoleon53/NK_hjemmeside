/* Sætter et kompendium sammen af de dele, lav_kompendium.py har lavet.
 *
 * Bruges af index.html og af kompendier/proev.js. Hvert kapitels dele ligger som sider i én PDF
 * (data/kapitel-N-pdf.js), og data/kapitler.js siger, hvilke sider der hører til hvilken del. Her bliver
 * de valgte sider kopieret over i en ny PDF, sidetallene bliver sat på, og indholdet bliver skrevet.
 * Indholdet står på forsiden i et hvidt felt under navn og klasse. Det får sin egen side, når læreren
 * vælger separat forside, når der ingen forside er, eller når der er flere linjer, end forsiden har plads til.
 * Et kompendium kan have dele fra flere kapitler: så ligger hvert kapitels forside foran kapitlets dele.
 * Tal og linjer til indholdet klippes ud af PDF'ens hjælpesider, så de får samme skrift som resten.
 * PDF-arbejdet laves af pdf-lib (pdf-lib.min.js).
 */
(function (rod) {
  'use strict';

  var NIVEAUER = ['lav', 'mellem', 'mange'];
  var EGEN = 'Egen øvelsesvejledning';
  var SIDSTE_BILAG = 'bilag-periodesystem';

  // Bogen, et kapitel hører til: kapitel 2 hører til C-bogen og kapitel B1 til B-bogen.
  function niveau(nr) {
    var m = /^([AB]?)\d/.exec(nr);
    return (m && m[1]) || 'C';
  }

  // Kapitlernes numre i rækkefølge: først C-bogens (1, 2 ...), så B-bogens (B1, B2 ...) og A-bogens. Til sidst
  // samlingerne, som ikke er kapitler (BL med de lange opgaver til kemi B, 1. nov. 2026).
  function numre(kapitler) {
    function noegle(nr) {
      return (kapitler[nr].samling ? 9000 : 0) + ['C', 'B', 'A'].indexOf(niveau(nr)) * 1000 + (parseInt(nr.replace(/^[AB]/, ''), 10) || 0);
    }
    return Object.keys(kapitler).sort(function (a, b) { return noegle(a) - noegle(b) || (a < b ? -1 : 1); });
  }
  // Kun kapitlerne, og kun samlingerne. En samling (samling: lange i opskriften) har ingen afsnit, men en liste af
  // lange opgaver (data.lange), som læreren sætter kryds ved hver for sig under "Lange opgaver til B-niveau".
  function kapitelnumre(kapitler) {
    return numre(kapitler).filter(function (nr) { return !kapitler[nr].samling; });
  }
  function samlinger(kapitler) {
    return numre(kapitler).filter(function (nr) { return kapitler[nr].samling; });
  }

  function del(data, id) {
    for (var i = 0; i < data.dele.length; i++) {
      if (data.dele[i].id === id) return data.dele[i];
    }
    return null;
  }

  // Valgene for ét kapitel, første gang det vælges: alle afsnit med de korte noter og en mellem mængde opgaver.
  // Har afsnittet ingen Mellem (fx 1.1 fra 29. okt. 2026, hvor der kun er Få), bliver det den største mængde under.
  function standardmaengde(a) {
    var o = a.opgaver || {};
    return o.mellem ? 'mellem' : o.lav ? 'lav' : 'ingen';
  }
  function kapitelvalg(data) {
    var v = { med: false, afsnit: {}, oevelser: {}, udgaver: {} };
    data.afsnit.forEach(function (a) { v.afsnit[a.nr] = { med: true, noter: true, ekstra: false, laesning: false, opgaver: standardmaengde(a) }; });
    data.oevelser.forEach(function (id) { v.oevelser[id] = false; });
    // En samlings lange opgaver er ikke valgt fra start.
    if (data.lange) {
      v.lange = {};
      data.lange.forEach(function (id) { v.lange[id] = false; });
    }
    return v;
  }

  // En øvelse kan have to eller tre udgaver. Den åbne (aaben) og den frie (fri, fra 10. dec. 2026) er hver en del
  // for sig, og valget står i v.udgaver.
  function oevelsesdel(data, v, id) {
    var u = data.udgaver && data.udgaver[id], s = v.udgaver && v.udgaver[id];
    return u && (s === 'aaben' || s === 'fri') && u[s] ? u[s] : id;
  }
  // Udgaverne af en øvelse som par [udgave, del] i rækkefølgen lukket, aaben, fri, så de passer til u.navne.
  function udgavepar(u, id) {
    return [['lukket', id]].concat(['aaben', 'fri'].filter(function (s) { return u[s]; }).map(function (s) { return [s, u[s]]; }));
  }

  // Et afsnit kan have en læseøvelse (oevelse-1.4-laesning og oevelse-2.4-laesning): eleverne læser afsnittet i
  // bogen med læsekortet. Læreren kan vælge den i stedet for noterne (Niels 1. nov. 2026), så den står ved
  // afsnittets noter på siden og ikke blandt øvelserne. Den er stadig en del, hvis navn begynder med oevelse-.
  function laesning(data, a) {
    var id = 'oevelse-' + a.nr + '-laesning';
    return data.oevelser.indexOf(id) >= 0 ? id : null;
  }
  // Kapitlets øvelser uden læseøvelserne.
  function oevelsesliste(data) {
    var laes = data.afsnit.map(function (a) { return laesning(data, a); });
    return data.oevelser.filter(function (id) { return laes.indexOf(id) < 0; });
  }

  // Et afsnit kan have ekstra noter (mere plads og flere hjælpebokse). Læreren vælger dem i stedet for de korte.
  // Har afsnittet en læseøvelse, og er den valgt, står den i stedet for noterne.
  function noterdel(a, av, data) {
    if (av && av.laesning && data && laesning(data, a)) return laesning(data, a);
    return av && av.ekstra && a.ekstra ? a.ekstra : a.noter;
  }

  // ---- Custom: læreren vælger selv opgaverne og deres rækkefølge (Niels 30. okt. 2026) ----
  // Et kapitel kan have opgavekort (data/opgavekort.js, lavet af lav_opgavekort.py): hver af bogens opgaver som et
  // kort, der er præcis så højt som opgaven. tilknyt lægger dem på kapitlet som kapitler[nr].opgavekort. Vælger
  // læreren custom, står opgaverne i valg.kapitler[nr].custom: { '1.2': ['1.2.1', '1.2.3'], ... }, hvor nøglen er
  // det afsnit, opgaverne står under i kompendiet (normalt deres eget, men læreren må flytte dem).
  function tilknyt(kapitler, kort) {
    Object.keys(kort || {}).forEach(function (nr) { if (kapitler[nr]) kapitler[nr].opgavekort = kort[nr]; });
  }
  function kortet(ok, nr) {
    for (var i = 0; i < ok.opgaver.length; i++) if (ok.opgaver[i].nr === nr) return ok.opgaver[i];
    return null;
  }
  function kortafsnit(ok, nr) {
    for (var i = 0; i < ok.afsnit.length; i++) if (ok.afsnit[i].nr === nr) return ok.afsnit[i];
    return null;
  }
  // Opgaverne i hvert afsnit, når custom begynder fra mængden m ('lav', 'mellem', 'mange' eller 'ingen'). m kan også
  // være et objekt med en mængde pr. afsnit. Har afsnittet ikke mængden (1.1 har kun Få), bruges den største under.
  function customStart(data, m) {
    var ud = {};
    data.opgavekort.afsnit.forEach(function (a) {
      var maengde = typeof m === 'object' ? m[a.nr] : m;
      var i = NIVEAUER.indexOf(maengde), liste = [];
      for (; i >= 0 && !liste.length; i--) liste = a.maengder[NIVEAUER[i]] || [];
      ud[a.nr] = liste.slice();
    });
    return ud;
  }
  // Opgaverne i et afsnits del lagt på sider. Hver side er en liste af stykker med y: afstanden fra tekstens top
  // (2,3 cm under papirets kant). Første side begynder med afsnittets overskrift. En opgave deles ikke: er der ikke
  // plads til den, kommer den øverst på næste side, som når Typst laver kompendiet. Opgaverne får numre forfra.
  function pak(ok, afsnit, liste) {
    var m = ok.maal, plads = m.hoejde - m.top - m.bund;
    var a = kortafsnit(ok, afsnit);
    var sider = [[{ slags: 'hoved', afsnit: a, y: 0, h: a.hh }]], y = a.hh, n = 0;
    liste.forEach(function (nr) {
      var k = kortet(ok, nr);
      if (!k) return;
      var top = y + m.luft;
      if (top + k.h > plads + 0.5) {
        sider.push([]);
        top = 0;
      }
      sider[sider.length - 1].push({ slags: 'opgave', kort: k, n: ++n, y: top, h: k.h });
      y = top + k.h;
    });
    return sider;
  }

  // Valgene, når siden åbnes første gang: intet kapitel er valgt.
  function standardvalg(kapitler) {
    var valg = { forside: true, indhold: true, separat: false, kapitler: {}, bilag: {} };
    numre(kapitler).forEach(function (nr) { valg.kapitler[nr] = kapitelvalg(kapitler[nr]); });
    return valg;
  }

  // De valgte kapitler og samlinger. En samling er kun med, når mindst én af dens opgaver har et kryds.
  function valgte(kapitler, valg) {
    return numre(kapitler).filter(function (nr) {
      var v = valg.kapitler[nr];
      if (!v || !v.med) return false;
      return !kapitler[nr].samling || (kapitler[nr].lange || []).some(function (id) { return v.lange && v.lange[id]; });
    });
  }

  // De bilag, de valgte kapitler har, hvert bilag én gang. Det periodiske system står altid sidst.
  function bilagene(kapitler, valg) {
    var ud = [], sidst = null;
    valgte(kapitler, valg).forEach(function (nr) {
      kapitler[nr].bilag.forEach(function (id) {
        if (id === SIDSTE_BILAG) { sidst = sidst || { id: id, kap: nr }; return; }
        if (!ud.some(function (b) { return b.id === id; })) ud.push({ id: id, kap: nr });
      });
    });
    if (sidst) ud.push(sidst);
    return ud.map(function (b) { b.del = del(kapitler[b.kap], b.id); return b; });
  }

  // Er bilaget med? De andre bilag er med, til man fjerner krydset. Det periodiske system er kun med fra start, når
  // kapitel 1 eller kapitel 5 er valgt; ellers kommer det kun med, når man selv sætter kryds (Niels 29. okt. 2026;
  // kapitel 5 med mængdeberegning, hvor atommasserne skal slås op, 4. dec. 2026). Et kryds, man selv har sat eller
  // fjernet, gælder altid.
  var PERIODESYSTEM_FRA_START = ['1', '5'];
  function bilagMed(valg, id) {
    if (id !== SIDSTE_BILAG) return valg.bilag[id] !== false;
    if (typeof valg.bilag[id] === 'boolean') return valg.bilag[id];
    return PERIODESYSTEM_FRA_START.some(function (nr) { return !!(valg.kapitler[nr] && valg.kapitler[nr].med); });
  }

  // Navnet i indholdet. Det skal være præcis den første strimmel i kapitlets PDF (kapitelnavn i opskriften).
  function kapitelnavn(data) {
    return data.kapitelnavn || 'Kapitel ' + data.kapitel + ': ' + data.titel;
  }

  // "kapitel 2" eller "kapitel 1, 2 og 3".
  function kapitelord(liste) {
    if (!liste.length) return '';
    if (liste.length === 1) return 'kapitel ' + liste[0];
    return 'kapitel ' + liste.slice(0, -1).join(', ') + ' og ' + liste[liste.length - 1];
  }

  // Hvordan et antal linjer står i et felt med højden hoejde. g har linjernes største afstand (trin) og
  // størrelse (skala), og strimmel er en linjes højde i fuld størrelse. Er der ikke plads, rykker
  // linjerne sammen, og når de ikke kan stå tættere, bliver de mindre. passer siger, om de stadig er
  // store nok at læse (minskala).
  function opstilling(antal, hoejde, g, strimmel) {
    var s = g.skala || 1, t = g.trin;
    var taet = 0.66 * strimmel;
    if (antal > 1) t = Math.min(t, (hoejde - strimmel * s) / (antal - 1));
    if (t < taet * s) {
      s = hoejde / (taet * (antal - 1) + strimmel);
      t = taet * s;
    }
    return { trin: t, skala: s, passer: s >= (g.minskala || 0) };
  }

  // Feltet med indholdet på forsiden: ordet Indhold og linjerne under det. Alle mål er i punkt fra
  // sidens øverste venstre hjørne. Giver null, når der er flere linjer, end forsiden har plads til.
  // OVER og UNDER er luften over ordet Indhold og under den sidste linje, og EFTER er den ekstra luft
  // mellem ordet Indhold og den første linje.
  var OVER = 6, UNDER = 9, EFTER = 4;
  function forsidefelt(geo, antal) {
    var f = geo.forside;
    if (!f || !geo.etiket) return null;
    var o = opstilling(antal + 1, f.bund - f.top - OVER - UNDER - EFTER, f, geo.strimmel.h);
    if (!o.passer) return null;
    return { x: f.x, y: f.top + OVER, trin: o.trin, skala: o.skala, efter: EFTER,
      kant: { x: f.x - f.luft, y: f.top, b: o.skala * geo.indhold.bredde + 2 * f.luft,
        h: OVER + UNDER + EFTER + geo.strimmel.h * o.skala + antal * o.trin } };
  }

  // Højden af det felt, linjerne står i, når indholdet har sin egen side.
  function indholdshoejde(geo) {
    return (geo.indhold.bund || 767) - geo.indhold.y;
  }

  // Hvor mange sider indholdet fylder, når det ikke står på forsiden. Linjerne må ikke blive mindre end
  // MINDST af fuld størrelse, så er der mange linjer, deles de på flere sider.
  var MINDST = 0.8;
  function indholdssider(geo, antal) {
    var sh = geo.strimmel.h;
    var plads = Math.floor((indholdshoejde(geo) / (geo.indhold.minskala || MINDST) - sh) / (0.66 * sh)) + 1;
    return Math.max(1, Math.ceil(antal / plads));
  }

  // Planen for kompendiet: delene i rækkefølge med første side og antal sider (poster), og linjerne til
  // indholdet (linjer). egne er lærerens egne vejledninger: [{ navn, sider }]. indhold siger, hvor
  // indholdet står: 'forside', 'side' (sine egne sider) eller null. forlangt er sand, når indholdet skulle
  // have stået på forsiden, men har for mange linjer.
  function plan(kapitler, valg, egne) {
    var paaForside = !!(valg.forside && valg.indhold && !valg.separat);
    var p = laeg(kapitler, valg, egne, paaForside ? 0 : 1);
    if (!p.kapitler.length) return p;
    var geo = kapitler[p.kapitler[0]].geometri;
    var forlangt = paaForside && !forsidefelt(geo, p.linjer.length);
    var sider = forlangt || p.indhold === 'side' ? indholdssider(geo, p.linjer.length) : 0;
    if (forlangt || sider > 1) {
      p = laeg(kapitler, valg, egne, sider);
      p.forlangt = forlangt;
    }
    return p;
  }

  // egnesider: antallet af sider, indholdet får for sig selv. 0 betyder, at det står på forsiden.
  function laeg(kapitler, valg, egne, egnesider) {
    var poster = [], linjer = [], indhold = null;
    var side = 1;
    var med = valgte(kapitler, valg);
    // Er der kapitler med, kommer en samlings lange opgaver efter dem uden en ekstra forside.
    var medKapitler = med.some(function (nr) { return !kapitler[nr].samling; });
    function tilfoej(post) {
      post.side = side;
      side += post.sider;
      poster.push(post);
      return post;
    }
    function delpost(nr, id) {
      var d = del(kapitler[nr], id);
      var post = tilfoej({ slags: 'del', kap: nr, del: d, titel: d.titel, sider: d.sider });
      linjer.push({ kap: nr, titel: d.titel, side: post.side });
    }
    // Lærerens egne opgaver til et afsnit (custom), lagt på sider af pak.
    function custompost(nr, afsnit, liste) {
      var ok = kapitler[nr].opgavekort, sider = pak(ok, afsnit, liste);
      var titel = kortafsnit(ok, afsnit).titel;
      var post = tilfoej({ slags: 'custom', kap: nr, afsnit: afsnit, titel: titel, sider: sider.length, pakning: sider });
      linjer.push({ kap: nr, titel: titel, side: post.side });
    }
    med.forEach(function (nr, i) {
      var data = kapitler[nr], v = valg.kapitler[nr];
      var foerste = side;
      var kapitellinje = { kap: nr, titel: kapitelnavn(data), side: side, fed: true };
      var plads = linjer.length;
      var forside = valg.forside && !(data.samling && medKapitler) ?
        tilfoej({ slags: 'forside', kap: nr, titel: data.samling ? 'Forside: ' + kapitelnavn(data) : 'Forside til kapitel ' + nr, sider: 1 }) : null;
      if (i === 0 && valg.indhold) {
        if (forside && !egnesider) {
          forside.indhold = true;
          indhold = 'forside';
        } else {
          tilfoej({ slags: 'indhold', kap: nr, titel: 'Indhold', sider: Math.max(1, egnesider) });
          indhold = 'side';
          // Uden forside er indholdet kompendiets første side, og kapitlet begynder på siden efter.
          if (!valg.forside) kapitellinje.side = side;
        }
      }
      // En valgt læseøvelse står, hvor afsnittets noter ellers ville stå (noterdel).
      data.afsnit.forEach(function (a) {
        var av = v.afsnit[a.nr];
        if (!av || !av.med) return;
        if (av.noter !== false) delpost(nr, noterdel(a, av, data));
        if (v.custom && data.opgavekort) {
          if ((v.custom[a.nr] || []).length) custompost(nr, a.nr, v.custom[a.nr]);
        } else if (a.opgaver[av.opgaver]) delpost(nr, a.opgaver[av.opgaver]);
      });
      oevelsesliste(data).forEach(function (id) { if (v.oevelser[id]) delpost(nr, oevelsesdel(data, v, id)); });
      (data.lange || []).forEach(function (id) { if (v.lange && v.lange[id]) delpost(nr, id); });
      // Med flere kapitler får hvert kapitel sin egen linje i indholdet.
      if (med.length > 1 && side > foerste && side > kapitellinje.side) linjer.splice(plads, 0, kapitellinje);
    });
    (egne || []).forEach(function (e, i) {
      var post = tilfoej({ slags: 'egen', nr: i, titel: EGEN, navn: e.navn, sider: e.sider });
      linjer.push({ kap: null, titel: EGEN, side: post.side });
    });
    bilagene(kapitler, valg).forEach(function (b) {
      if (!bilagMed(valg, b.id)) return;
      var post = tilfoej({ slags: 'del', kap: b.kap, del: b.del, titel: b.del.titel, sider: b.del.sider });
      linjer.push({ kap: b.kap, titel: b.del.titel, side: post.side });
    });
    return { poster: poster, linjer: linjer, sider: side - 1, kapitler: med, indhold: indhold, forlangt: false };
  }

  // Kompendiets navn: "Kompendium til kapitel 2 og 3".
  // Med lange opgaver: "Kompendium til kapitel B2 med lange opgaver" eller "Kompendium med lange opgaver".
  function navn(kapitler, valg) {
    var med = valgte(kapitler, valg);
    var kap = med.filter(function (nr) { return !kapitler[nr].samling; });
    var saml = med.filter(function (nr) { return kapitler[nr].samling; });
    return 'Kompendium' + (kap.length ? ' til ' + kapitelord(kap) : '') +
      (saml.length ? ' med ' + saml.map(function (nr) { return kapitler[nr].titel.toLowerCase(); }).join(' og ') : '');
  }

  // Det felt på en hjælpeside, hvor tallet n står. g er målene fra skabelonen, og h er sidens højde.
  function talfelt(g, n, h) {
    var x = g.x + ((n - 1) % g.kolonner) * g.dx;
    var y = g.y + Math.floor((n - 1) / g.kolonner) * g.dy;
    return { left: x, bottom: h - y - g.h, right: x + g.b, top: h - y };
  }

  // Tegner opgavekortene på custom-siderne: sidehovedet, afsnittets overskrift og opgaverne, og i hver opgaves
  // bjælke "Opgave n:" og titlen, klippet ud af kortenes strimler. Alle mål er i punkt fra papirets øverste kant;
  // PDF'en måler fra bunden. Hvert stykke indlejres kun én gang pr. kapitel, selv om det tegnes flere gange.
  var LUFT_OVER = 7, LUFT_UNDER = 5;  // ekstra plads om en strimmel, så ascendere og descendere kommer med
  function tegnKort(PDFLib, ud, kapitler, tegninger) {
    var kaede = Promise.resolve();
    var prKapitel = {};
    tegninger.forEach(function (t) { (prKapitel[t.post.kap] = prKapitel[t.post.kap] || []).push(t); });
    Object.keys(prKapitel).forEach(function (nr) {
      kaede = kaede.then(function () {
        var ok = kapitler[nr].opgavekort, kilde = ok._kilde, m = ok.maal, H = m.hoejde;
        var noegler = [], sider = [], felter = [], opslag = {};
        function brug(noegle, side, felt) {
          if (!(noegle in opslag)) {
            opslag[noegle] = noegler.length;
            noegler.push(noegle);
            sider.push(kilde.getPage(side));
            felter.push(felt);
          }
          return noegle;
        }
        function strimmel(s) {
          var h = kilde.getPage(s.side).getHeight();
          return { left: s.x - 2, right: s.x + s.b + 3, bottom: h - (s.y + s.grund + LUFT_UNDER), top: h - (s.y - LUFT_OVER) };
        }
        // Først en liste over, hvad der skal tegnes hvor, så de samme stykker kan indlejres på én gang.
        var plan = [];
        prKapitel[nr].forEach(function (t) {
          var a = kortafsnit(ok, t.post.afsnit);
          var sh = t.nr === 0 ? ok.sidehoved : a.sidehoved;
          plan.push({ side: t.side, noegle: brug('s' + sh, sh), x: 0, top: 0, hel: sh });
          t.stykker.forEach(function (s) {
            var nr0 = s.slags === 'hoved' ? s.afsnit.hoved : s.kort.side;
            plan.push({ side: t.side, noegle: brug('s' + nr0, nr0), x: 0, top: m.top + s.y, hel: nr0 });
            if (s.slags !== 'opgave') return;
            var tal = ok.numre[Math.min(s.n, ok.numre.length) - 1], titel = ok.titler[s.kort.nr];
            var grund = m.top + s.y + s.kort.grund;  // bjælkens grundlinje
            var x = m.venstre + m.inset;
            plan.push({ side: t.side, noegle: brug('n' + s.n, tal.side, strimmel(tal)), x: x - 2, bund: grund + LUFT_UNDER });
            plan.push({ side: t.side, noegle: brug('t' + s.kort.nr, titel.side, strimmel(titel)), x: x + tal.efter - 2, bund: grund + LUFT_UNDER });
          });
        });
        return ud.embedPages(sider, felter).then(function (stykker) {
          plan.forEach(function (p) {
            var stykke = stykker[opslag[p.noegle]];
            // Et helt kort står med sin øverste kant i top; en strimmel med sin nederste kant i bund.
            var y = p.hel !== undefined ? H - p.top - kilde.getPage(p.hel).getHeight() : H - p.bund;
            p.side.drawPage(stykke, { x: p.x, y: y });
          });
        });
      });
    });
    return kaede;
  }

  // Sætter kompendiet sammen og giver PDF'en som bytes.
  // hentPdf(nr) giver et løfte om kapitlets PDF (base64). egne: [{ navn, sider, bytes }].
  function saml(PDFLib, kapitler, hentPdf, valg, egne) {
    egne = egne || [];
    var p = plan(kapitler, valg, egne);
    var kilder = {};   // kapitlets nummer -> PDF'en med kapitlets dele
    var koe = {};      // kapitlets nummer -> de kopierede sider, i den rækkefølge de skal bruges
    var flere = [];    // de ekstra sider til indholdet, når det fylder mere end én side
    var ud;
    var brugte = [];
    p.poster.forEach(function (post) {
      if (post.kap && brugte.indexOf(post.kap) < 0) brugte.push(post.kap);
    });

    // Kapitler med custom-opgaver skal også bruge PDF'en med opgavekortene: hentPdf(nr, 'opgavekort').
    var medKort = [];
    p.poster.forEach(function (post) {
      if (post.slags === 'custom' && medKort.indexOf(post.kap) < 0) medKort.push(post.kap);
    });
    var tegninger = [];  // de custom-sider, der skal tegnes på, når alle sider er lagt ind

    // Hvert kapitels PDF læses kun første gang.
    var hent = Promise.all(brugte.map(function (nr) {
      var data = kapitler[nr];
      if (data._kilde) { kilder[nr] = data._kilde; return null; }
      return Promise.resolve(hentPdf(nr)).then(function (pdf) { return PDFLib.PDFDocument.load(pdf); })
        .then(function (dok) { data._kilde = kilder[nr] = dok; });
    }).concat(medKort.map(function (nr) {
      var ok = kapitler[nr].opgavekort;
      if (ok._kilde) return null;
      return Promise.resolve(hentPdf(nr, 'opgavekort')).then(function (pdf) { return PDFLib.PDFDocument.load(pdf); })
        .then(function (dok) { ok._kilde = dok; });
    })));

    return hent.then(function () {
      return PDFLib.PDFDocument.create();
    }).then(function (nyt) {
      ud = nyt;
      ud.setTitle(navn(kapitler, valg));
      ud.setCreator('Kemibogen');
      // Alle sider fra ét kapitel hentes på én gang, så skrifter og figurer kun kommer med én gang.
      return Promise.all(brugte.map(function (nr) {
        var data = kapitler[nr], sidenumre = [];
        p.poster.forEach(function (post) {
          if (post.kap !== nr || post.slags === 'custom') return;
          if (post.slags === 'forside') sidenumre.push(data.forside);
          else if (post.slags === 'indhold') sidenumre.push(data.hjaelpesider.indhold);
          else for (var i = 0; i < post.del.sider; i++) sidenumre.push(post.del.start + i);
        });
        // Er kapitlet lavet om, mens siden var åben, passer den gamle sideplan ikke til den nye PDF.
        var antal = kilder[nr].getPageCount();
        if (sidenumre.some(function (s) { return s >= antal; }))
          throw new Error('Kompendiet er blevet opdateret, mens siden var åben. Tryk F5, og prøv igen.');
        return ud.copyPages(kilder[nr], sidenumre).then(function (sider) { koe[nr] = sider; });
      }));
    }).then(function () {
      // Fylder indholdet flere sider, hentes siden Indhold én gang til for hver ekstra side. Det sker i
      // hvert sit kald, så siderne ikke kommer til at dele indhold.
      var kaede = Promise.resolve();
      p.poster.forEach(function (post) {
        if (post.slags !== 'indhold') return;
        for (var i = 1; i < post.sider; i++) {
          kaede = kaede.then(function () {
            return ud.copyPages(kilder[post.kap], [kapitler[post.kap].hjaelpesider.indhold]);
          }).then(function (sider) { flere.push(sider[0]); });
        }
      });
      return kaede;
    }).then(function () {
      // Siderne lægges ind i rækkefølge. Lærerens egne filer hentes ind, hvor de skal stå.
      var kaede = Promise.resolve();
      p.poster.forEach(function (post) {
        kaede = kaede.then(function () {
          if (post.slags === 'custom') {
            // Tomme A4-sider, som opgavekortene tegnes på bagefter.
            var m = kapitler[post.kap].opgavekort.maal;
            post.pakning.forEach(function (stykker, i) {
              tegninger.push({ side: ud.addPage([m.bredde, m.hoejde]), post: post, nr: i, stykker: stykker });
            });
            return null;
          }
          if (post.slags !== 'egen') {
            for (var i = 0; i < post.sider; i++) ud.addPage(post.slags === 'indhold' && i ? flere.shift() : koe[post.kap].shift());
            return null;
          }
          return PDFLib.PDFDocument.load(egne[post.nr].bytes, { ignoreEncryption: true }).then(function (egen) {
            return ud.copyPages(egen, egen.getPageIndices());
          }).then(function (egnesider) {
            egnesider.forEach(function (s) { ud.addPage(s); });
          });
        });
      });
      return kaede;
    }).then(function () {
      return tegnKort(PDFLib, ud, kapitler, tegninger);
    }).then(function () {
      if (!brugte.length) return null;
      // Tallene og linjen til lærerens egne vejledninger klippes fra det første kapitel, og hver dels
      // linje fra delens eget kapitel. Sidetal kommer på alle sider undtagen forsider og lærerens egne.
      var hoved = brugte[0];
      var geo = kapitler[hoved].geometri;
      var klip = {};
      function klipud(nr, hjaelpeside, felt, tegn) {
        (klip[nr] = klip[nr] || []).push({ side: kilder[nr].getPage(kapitler[nr].hjaelpesider[hjaelpeside]), felt: felt, tegn: tegn });
      }
      var h = kilder[hoved].getPage(kapitler[hoved].hjaelpesider.sidetal).getHeight();
      p.poster.forEach(function (post) {
        if (post.slags === 'forside' || post.slags === 'egen') return;
        for (var i = 0; i < post.sider; i++) {
          (function (n) {
            klipud(hoved, 'sidetal', talfelt(geo.sidetal, n, h), function (stykke) {
              var side = ud.getPage(n - 1);
              side.drawPage(stykke, { x: (side.getWidth() - geo.sidetal.b) / 2, y: geo.fod });
            });
          })(post.side + i);
        }
      });
      // Indholdet: på sin egen side eller i et hvidt felt på forsiden. m er stedet, linjerne står:
      // første linjes øverste venstre hjørne (x, y fra sidens top), afstanden mellem linjerne og skalaen.
      // indhold er siderne, linjerne står på, og prSide er antallet af linjer på hver.
      var indhold = null, m = null, foerste = 0, prSide = Math.max(1, p.linjer.length);
      var sh = geo.strimmel.h;
      p.poster.forEach(function (post) {
        if (post.slags === 'indhold') {
          indhold = [];
          for (var i = 0; i < post.sider; i++) indhold.push(ud.getPage(post.side - 1 + i));
          prSide = Math.max(1, Math.ceil(p.linjer.length / post.sider));
          var o = opstilling(prSide, indholdshoejde(geo), geo.indhold, sh);
          m = { x: geo.indhold.x, y: geo.indhold.y, trin: o.trin, skala: o.skala };
        } else if (post.slags === 'forside' && post.indhold) {
          indhold = [ud.getPage(post.side - 1)];
          m = forsidefelt(geo, p.linjer.length);
          foerste = 1;
        }
      });
      if (indhold && m) {
        var hoejde = indhold[0].getHeight();
        // En linjes nederste kant, målt fra sidens bund som i PDF'en.
        var bund = function (nr) { return hoejde - (m.y + nr * m.trin + (nr ? m.efter || 0 : 0)) - sh * m.skala; };
        var tegn = function (x, nr, side) {
          return function (stykke) { indhold[side || 0].drawPage(stykke, { x: x, y: bund(nr), xScale: m.skala, yScale: m.skala }); };
        };
        if (m.kant) {
          // Det hvide felt dækker forsidens motiv, så linjerne kan læses. Øverst står ordet Indhold.
          var r = 6, k = m.kant;
          indhold[0].drawSvgPath('M' + r + ',0 H' + (k.b - r) + ' Q' + k.b + ',0 ' + k.b + ',' + r + ' V' + (k.h - r) +
            ' Q' + k.b + ',' + k.h + ' ' + (k.b - r) + ',' + k.h + ' H' + r + ' Q0,' + k.h + ' 0,' + (k.h - r) + ' V' + r + ' Q0,0 ' + r + ',0 Z',
            { x: k.x, y: hoejde - k.y, color: PDFLib.rgb(1, 1, 1), borderColor: PDFLib.rgb(0.765, 0.839, 0.831), borderWidth: 0.75 });
          var e = geo.etiket;
          klipud(hoved, 'strimler', { left: e.x, bottom: h - e.y - e.h, right: e.x + e.b, top: h - e.y }, tegn(m.x, 0));
        }
        p.linjer.forEach(function (linje, i) {
          var side = Math.floor(i / prSide);
          var nr = i - side * prSide + foerste;
          var kap = linje.kap || hoved;
          var strimmel = kapitler[kap].strimler.indexOf(linje.titel);
          if (strimmel >= 0) {
            var y = geo.strimmel.y + strimmel * sh;
            klipud(kap, 'strimler', { left: geo.strimmel.x, bottom: h - y - sh, right: geo.strimmel.x + geo.strimmel.b, top: h - y }, tegn(m.x, nr, side));
          }
          klipud(hoved, 'indholdstal', talfelt(geo.indholdstal, linje.side, h),
            tegn(m.x + m.skala * (geo.indhold.bredde - geo.indholdstal.b), nr, side));
        });
      }
      return Promise.all(Object.keys(klip).map(function (nr) {
        return ud.embedPages(klip[nr].map(function (k) { return k.side; }), klip[nr].map(function (k) { return k.felt; }))
          .then(function (stykker) {
            stykker.forEach(function (stykke, i) { klip[nr][i].tegn(stykke); });
          });
      }));
    }).then(function () {
      return ud.save();
    });
  }

  var Kompendium = { NIVEAUER: NIVEAUER, numre: numre, kapitelnumre: kapitelnumre, samlinger: samlinger, valgte: valgte,
    niveau: niveau, kapitelvalg: kapitelvalg, standardvalg: standardvalg,
    oevelsesdel: oevelsesdel, udgavepar: udgavepar, noterdel: noterdel, laesning: laesning, oevelsesliste: oevelsesliste,
    tilknyt: tilknyt, kortet: kortet, kortafsnit: kortafsnit, customStart: customStart, pak: pak,
    bilagene: bilagene, bilagMed: bilagMed, plan: plan, navn: navn, saml: saml };
  if (typeof module !== 'undefined' && module.exports) module.exports = Kompendium;
  else rod.Kompendium = Kompendium;
})(typeof window !== 'undefined' ? window : this);
