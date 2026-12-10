/* =====================================================================
   panel/lav_korte_links.js - laver de korte adresser kemiformler.dk/a/<navn>
   ---------------------------------------------------------------------
   Kør efter hver ændring i panel/menu.js:   node animationer/panel/lav_korte_links.js

   Hver animation i menuen får en lille side a/<navn>.html i roden af hjemmesiden
   med animationens titel og beskrivelse (<title> og og:title). Siden sender
   straks videre til panelet (samling_alt.html?emne=<kode>, fanen efter # følger med).

   Hvorfor (Niels 9. dec. 2026): Lectio og andre sider, der viser et link med titel,
   henter siden uden at køre JavaScript. Panelet har altid titlen "Kemi-animationer",
   så alle links fik den titel. GitHub Pages viser a/afstemning.html, når man skriver
   kemiformler.dk/a/afstemning.

   Filnavnet er koden med - i stedet for . (b5.1 -> a/b5-1.html), da GitHub Pages
   ikke finder a/b5.1.html under adressen /a/b5.1. Siderne til gamle koder bliver
   liggende (fra 10. dec. 2026, da kemi B's koder blev mappenavne): de sender til den
   gamle kode, som GAMMEL i panel.js sender videre, så delte links beholder titlen.
   Koder uden side sendes videre af 404.html.
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROD = path.resolve(__dirname, '..', '..');
const MAPPE = path.join(ROD, 'a');

const kontekst = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'menu.js'), 'utf8'), kontekst);
const D = kontekst.window.PANEL_MENU;

function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}
function filnavn(emne) { return emne.toLowerCase().replace(/\./g, '-'); }

const side = (a, niveau) => {
    const fil = filnavn(a.emne);
    const maal = '../animationer/samling_alt.html?emne=' + encodeURIComponent(a.emne.toLowerCase());
    const titel = 'Animation: ' + a.navn;   // "Animation:" foran (Niels 9. dec. 2026)
    const beskr = a.beskrivelse || ('Animation til kemi ' + niveau + ' på kemiformler.dk');
    return `<!DOCTYPE html>
<html lang="da">
<head>
<meta charset="UTF-8">
<!-- Lavet af animationer/panel/lav_korte_links.js. Ret ikke her, ret menu.js og kør scriptet. -->
<script>location.replace(${JSON.stringify(maal)} + location.hash);</script>
<title>${esc(titel)}</title>
<meta name="description" content="${esc(beskr)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="kemiformler.dk">
<meta property="og:title" content="${esc(titel)}">
<meta property="og:description" content="${esc(beskr)}">
<meta property="og:url" content="https://kemiformler.dk/a/${fil}">
<meta property="og:image" content="https://kemiformler.dk/assets/img/logo.png">
<meta name="robots" content="noindex">
<link rel="canonical" href="https://kemiformler.dk/a/${fil}">
<link rel="icon" href="../assets/img/logo.svg" type="image/svg+xml">
</head>
<body>
<p><a href="${esc(maal)}">Åbn animationen: ${esc(titel)}</a></p>
</body>
</html>
`;
};

fs.mkdirSync(MAPPE, { recursive: true });
let n = 0;
const set = new Set();
for (const niveau of Object.keys(D)) {
    for (const kap of D[niveau]) {
        for (const a of kap.animationer) {
            const fil = filnavn(a.emne);
            if (set.has(fil)) { console.warn('Dobbelt kode, springes over:', a.emne); continue; }
            set.add(fil);
            fs.writeFileSync(path.join(MAPPE, fil + '.html'), side(a, niveau));
            n++;
        }
    }
}
console.log(n + ' korte adresser lavet i ' + MAPPE);
