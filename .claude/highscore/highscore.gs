/* =====================================================================
   Highscorelister til spillene på kemiformler.dk (22. nov. 2026,
   Organiske grupper C og Millionær på tid tilføjet 27. nov. 2026;
   sb3.4, sb3.5, Syntesemester og Kemihammeren 30. nov. 2026;
   Kemihammerens fagord og syv highscore-faner 10. dec. 2026)

   Ét regneark med ét faneblad pr. spil. Første spil er samlebåndet i
   sc2.3 Kemikalielageret. Skal et nyt spil have en liste, skrives det i
   SPIL nedenfor med den højeste score, et menneske kan nå, og scriptet
   udrulles igen (Udrul > Administrer udrulninger > blyant > Ny version).

   Spil på tid (tid: true) vinder med den laveste tid. Tiden gemmes med
   én decimal, og listen giver { navn, sekunder } i stedet for point.

   Spillet henter listen med  ...exec?spil=sc2.3
   og sender et resultat som JSON:  { spil, navn, point, niveau, sekunder }
   ===================================================================== */

const SPIL = {
  /* Samlebåndet kan højst give ca. 19 100 point, før det umenneskelige
     niveau er klaret, og et klaret umenneskeligt niveau sendes aldrig. */
  'sc2.3': { navn: 'Samlebåndet (sc2.3)', maks: 20000, pointPrSekund: 120 },
  /* Organiske grupper, Kemi C. Spillet slutter ikke ved Stofgruppemester
     (14 000 point), så loftet er højt; 100 point pr. molekyle og bonus ved
     oprydning giver langt under 400 point pr. sekund. Kemi B har sin egen,
     ældre liste i et andet regneark. */
  'spil4c': { navn: 'Organiske grupper C (spil4)', maks: 100000, pointPrSekund: 400 },
  /* Kemi-Millionær på tid: kun en vundet million (alle 15 spørgsmål).
     Uret går kun, mens svarene står fremme, så et menneske bruger mindst
     omkring et sekund pr. spørgsmål. */
  'spil2': { navn: 'Millionær på tid (spil2)', tid: true, niveau: 15, minSekunder: 8, maksSekunder: 3600 },
  /* Kort og godt, Parring (spil9): ét faneblad pr. indbygget sæt, kun 6 par
     pr. runde (niveau 6), laveste tid inkl. 5 s pr. fejl. point = antal kort
     i sættet. minSekunder = 0,6 s pr. kort (to klik pr. kort), rundet ned. */
  'spil9-grundstoffer':   { navn: 'Kort og godt C1 Grundstoffer (spil9)', tid: true, niveau: 6, minSekunder: 19, maksSekunder: 3600 },
  'spil9-ioner':          { navn: 'Kort og godt C2 Ioner (spil9)', tid: true, niveau: 6, minSekunder: 18, maksSekunder: 3600 },
  'spil9-molekyler':      { navn: 'Kort og godt C3 Molekyler (spil9)', tid: true, niveau: 6, minSekunder: 16, maksSekunder: 3600 },
  'spil9-organisk':       { navn: 'Kort og godt C4 Organisk (spil9)', tid: true, niveau: 6, minSekunder: 18, maksSekunder: 3600 },
  'spil9-beregninger':    { navn: 'Kort og godt C5-C6 Beregninger (spil9)', tid: true, niveau: 6, minSekunder: 15, maksSekunder: 3600 },
  'spil9-syrebase-redox': { navn: 'Kort og godt C7-C8 Syre-base og redox (spil9)', tid: true, niveau: 6, minSekunder: 16, maksSekunder: 3600 },
  /* Betydende cifre, fanen Blandet (sc5.11): ti opgaver på tid, 10 s pr.
     forkert første svar, hint eller vist svar. Kun hele runder (niveau 10).
     point = rigtige i første forsøg. Mindst 1 s pr. opgave. */
  'sc5.11': { navn: 'Betydende cifre, Blandet (sc5.11)', tid: true, niveau: 10, minSekunder: 10, maksSekunder: 3600 },
  /* Geometrisk isomeri, spillet på tid (sb3.4): 15 molekyler, højst 100
     point hver. niveau = antal rigtige. */
  'sb3.4-ct': { navn: 'Cis eller trans (sb3.4)', maks: 1500, pointPrSekund: 150 },
  'sb3.4-ez': { navn: 'E eller Z (sb3.4)', maks: 1500, pointPrSekund: 150 },
  /* Spejlbilledeisomeri, spillet på tid (sb3.5): de samme tal som sb3.4 */
  'sb3.5-c':  { navn: 'Asymmetriske C-atomer (sb3.5)', maks: 1500, pointPrSekund: 150 },
  'sb3.5-rs': { navn: 'R eller S (sb3.5)', maks: 1500, pointPrSekund: 150 },
  /* Syntesemester (sb4.7): fane 1 kun rekordudgaven (højst 500 point pr.
     slag og godt et slag pr. sekund), fane 2 kun 1 minut, fane 3 ti
     synteser (højst ca. 13 000 point). Med elimination sendes intet. */
  'syntese1': { navn: 'Syntesemester 1 Grupperne (sb4.7)', maks: 300000, pointPrSekund: 1500 },
  'syntese2': { navn: 'Syntesemester 2 Reaktionerne (sb4.7)', maks: 100, pointPrSekund: 2 },
  'syntese3': { navn: 'Syntesemester 3 Syntesen (sb4.7)', maks: 20000, pointPrSekund: 600 },
  /* Kemihammeren (spil10), rekordudgaven: ét faneblad pr. kapitel og ét
     for alle. Samme spil og tal som Syntesemester 1. */
  'spil10-k1':   { navn: 'Kemihammeren C1 Atomer (spil10)', maks: 300000, pointPrSekund: 1500 },
  'spil10-k2':   { navn: 'Kemihammeren C2 Ioner (spil10)', maks: 300000, pointPrSekund: 1500 },
  'spil10-k3':   { navn: 'Kemihammeren C3 Molekyler (spil10)', maks: 300000, pointPrSekund: 1500 },
  'spil10-k4':   { navn: 'Kemihammeren C4 Organisk (spil10)', maks: 300000, pointPrSekund: 1500 },
  'spil10-k5':   { navn: 'Kemihammeren C5 Mængder (spil10)', maks: 300000, pointPrSekund: 1500 },
  'spil10-k6':   { navn: 'Kemihammeren C6 Koncentration (spil10)', maks: 300000, pointPrSekund: 1500 },
  'spil10-k7':   { navn: 'Kemihammeren C7 Syre-base (spil10)', maks: 300000, pointPrSekund: 1500 },
  'spil10-k8':   { navn: 'Kemihammeren C8 Redox (spil10)', maks: 300000, pointPrSekund: 1500 },
  'spil10-alle': { navn: 'Kemihammeren alle kapitler (spil10)', maks: 300000, pointPrSekund: 1500 },
  /* Highscore-fanerne i superanimationerne (faelles/highscore.js): ti
     runder, højst 100 point hver, niveau = antal rigtige. */
  'sc6.1': { navn: 'Ram koncentrationen (sc6.1)', maks: 1000, pointPrSekund: 150 },
  'sc6.2': { navn: 'Find flasken (sc6.2)', maks: 1000, pointPrSekund: 150 },
  'sc6.3': { navn: 'Titrer på tid (sc6.3)', maks: 1000, pointPrSekund: 150 },
  'sb4.4-typer': { navn: 'Sortér alkoholerne (sb4.4)', maks: 1000, pointPrSekund: 150 },
  'ioner': { navn: 'Ionernes navne (C2)', maks: 1000, pointPrSekund: 150 },
  'alkoholer_og_syrer': { navn: 'Alkoholer og syrer, navne (C4)', maks: 1000, pointPrSekund: 150 },
  'vand_eller_heptan': { navn: 'Vand eller heptan (C3)', maks: 1000, pointPrSekund: 150 },
  /* Kemi-OL, fanen Ukendt salt (22. dec. 2026): 1000 point fra start, minus
     ét pr. sekund og 60 pr. forkert aflevering. niveau = 6 flasker. */
  /* 23. dec. 2026: to kategorier. faeldning-ol er nu med flammeprøve
     (navnet er fanebladets og må ikke ændres), den nye er uden. */
  'faeldning-ol-uden': { navn: 'Kemi-OL uden flammeprøve (C2.4)', maks: 1000, pointPrSekund: 150 },
  'faeldning-ol': { navn: 'Kemi-OL, ukendte salte (C2.4)', maks: 1000, pointPrSekund: 150 },
  /* Generation 3 (22. dec. 2026): highscore-fanerne i udkastene i
     NK_Undervisning/gen3. Listerne er tomme, til udkastet er godkendt. Samme
     regler som ovenfor; titrering_eddike er én titrering på højst 1000 point. */
  'afstemning': { navn: 'Afstemning, Find tallet (C1.4)', maks: 1000, pointPrSekund: 150 },
  'atombygger': { navn: 'Atomets partikler (C1.2)', maks: 1000, pointPrSekund: 150 },
  'betydende_cifre': { navn: 'Betydende cifre på tid (C5.1)', maks: 1000, pointPrSekund: 150 },
  'dnph-og-tollens': { navn: 'DNPH og Tollens (B4.3)', maks: 1000, pointPrSekund: 150 },
  'elektronprikformler': { navn: 'Elektronprikformler (C3.1)', maks: 1000, pointPrSekund: 150 },
  'estersyntese-navne': { navn: 'Esternavne (B4.5)', maks: 1000, pointPrSekund: 150 },
  'forbraending': { navn: 'Forbrændinger (C4.3)', maks: 1000, pointPrSekund: 150 },
  'indgreb-i-ligevaegte': { navn: 'Indgreb i ligevægte (B2.4)', maks: 1000, pointPrSekund: 150 },
  'oxidationstal': { navn: 'Oxidationstal (C8.3)', maks: 1000, pointPrSekund: 150 },
  'ph_i_syrer_og_baser': { navn: 'pH i syrer og baser (B6.3)', maks: 1000, pointPrSekund: 150 },
  'polaere_molekyler': { navn: 'Polære molekyler (C3.3)', maks: 1000, pointPrSekund: 150 },
  'polysaccharider': { navn: 'Polysaccharider (B7.3)', maks: 1000, pointPrSekund: 150 },
  'proteiner-niveauer': { navn: 'Proteiner, De fire niveauer (B7.7)', maks: 1000, pointPrSekund: 150 },
  'redoxafstemning': { navn: 'Redoxafstemning, Stigning og fald (C8.4)', maks: 1000, pointPrSekund: 150 },
  'rumfang_og_fortynding': { navn: 'Rumfang og fortynding (B2.4)', maks: 1000, pointPrSekund: 150 },
  'rumlig_opbygning': { navn: 'Rumlig opbygning (C3.2)', maks: 1000, pointPrSekund: 150 },
  'spaendingsraekken': { navn: 'Spændingsrækken (C8.2)', maks: 1000, pointPrSekund: 150 },
  'stofmaengdeberegning': { navn: 'Stofmængdeberegning (C5.3)', maks: 1000, pointPrSekund: 150 },
  'syrestyrke': { navn: 'Ks og pKs (B6.2)', maks: 1000, pointPrSekund: 150 },
  'titrering_eddike': { navn: 'Titrering af eddike (C7.5)', maks: 1000, pointPrSekund: 150 }
};

const TIDSZONE = 'Europe/Copenhagen';
const TOP = 10;

function doGet(e) {
  const spil = String((e && e.parameter && e.parameter.spil) || '');
  if (!SPIL[spil]) return svar_({ fejl: 'ukendt spil' });
  return svar_(lister_(spil));
}

function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (fejl) {
    return svar_({ fejl: 'ugyldig' });
  }
  const spil = String(data.spil || '');
  const regler = SPIL[spil];
  if (!regler) return svar_({ fejl: 'ukendt spil' });

  const navn = rensNavn_(data.navn);
  const point = Math.floor(Number(data.point)) || 0;
  const niveau = Math.floor(Number(data.niveau)) || 0;
  const sekunder = regler.tid ? Math.round(Number(data.sekunder) * 10) / 10 || 0 : Math.floor(Number(data.sekunder)) || 0;

  /* Et resultat, et menneske ikke kan nå, kommer ikke på listen */
  const muligt = regler.tid
    ? sekunder >= regler.minSekunder && sekunder <= regler.maksSekunder && (!regler.niveau || niveau === regler.niveau)
    : point > 0 && point <= regler.maks && point <= regler.pointPrSekund * sekunder + 100;
  if (!navn || !muligt) return svar_(Object.assign({ ok: false }, lister_(spil)));

  const laas = LockService.getScriptLock();
  laas.waitLock(10000);
  try {
    ark_(spil).appendRow([new Date(), navn, point, niveau, sekunder]);
  } finally {
    laas.releaseLock();
  }
  return svar_(Object.assign({ ok: true }, lister_(spil)));
}

/* Top 10 denne uge (fra mandag kl. 0) og alle tider. Hvert navn står
   kun én gang, med sit bedste resultat. */
function lister_(spil) {
  const ark = ark_(spil);
  const sidste = ark.getLastRow();
  const raekker = sidste > 1 ? ark.getRange(2, 1, sidste - 1, 5).getValues() : [];
  const alle = raekker.map(function (r) {
    return { tid: new Date(r[0]), navn: String(r[1]), point: Number(r[2]) || 0, sekunder: Number(r[4]) || 0 };
  });
  const mandag = ugensStart_();
  const paaTid = !!SPIL[spil].tid;
  return {
    uge: bedste_(alle.filter(function (r) { return r.tid >= mandag; }), paaTid),
    alle: bedste_(alle, paaTid)
  };
}

/* Point: flest er bedst. Tid: lavest er bedst. Står to lige, vinder den,
   der kom først. */
function bedste_(raekker, paaTid) {
  function bedre(a, b) { return paaTid ? a.sekunder < b.sekunder : a.point > b.point; }
  const pr = {};
  raekker.forEach(function (r) {
    const n = r.navn.toLowerCase();
    if (!pr[n] || bedre(r, pr[n])) pr[n] = r;
  });
  return Object.keys(pr).map(function (n) { return pr[n]; })
    .sort(function (a, b) {
      return (paaTid ? a.sekunder - b.sekunder : b.point - a.point) || a.tid - b.tid;
    })
    .slice(0, TOP)
    .map(function (r) { return paaTid ? { navn: r.navn, sekunder: r.sekunder } : { navn: r.navn, point: r.point }; });
}

function ugensStart_() {
  const nu = new Date();
  const dag = Number(Utilities.formatDate(nu, TIDSZONE, 'u'));          /* 1 = mandag */
  const dato = Utilities.formatDate(nu, TIDSZONE, 'yyyy-MM-dd');
  const midnat = Utilities.parseDate(dato + ' 00:00:00', TIDSZONE, 'yyyy-MM-dd HH:mm:ss');
  return new Date(midnat.getTime() - (dag - 1) * 24 * 60 * 60 * 1000);
}

/* Navnet: højst 20 tegn, ingen styretegn, og et navn, der begynder med
   =, +, - eller @, bliver ikke til en formel i regnearket */
function rensNavn_(navn) {
  let n = String(navn || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().substring(0, 20);
  if (/^[=+\-@]/.test(n)) n = "'" + n;
  return n;
}

function ark_(spil) {
  const regneark = SpreadsheetApp.getActiveSpreadsheet();
  const navn = SPIL[spil].navn;
  let ark = regneark.getSheetByName(navn);
  if (!ark) ark = regneark.insertSheet(navn);
  if (ark.getLastRow() === 0) ark.appendRow(['Tidspunkt', 'Navn', 'Point', 'Niveau', 'Sekunder']);
  return ark;
}

function svar_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
