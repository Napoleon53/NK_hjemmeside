/* =====================================================================
   periodisk.js - det periodiske system, eleven selv kan aabne

   Niels 5. dec. 2026: "der skal hænge et periodisk system som man kan
   åbne og det skal være med navne og hovedgrupper og trappe". Eleven
   kan ogsaa svare uden at aabne det.

   Opstillingen er bogens periodesystem-hovedgrupper.svg (hovedgruppe
   1-8 over soejlerne, Undergrupper, Periode 1-7 og trappen fra bor til
   astat), med grundstoffets navn i hvert felt. Tabellen bygges i
   #periodisk (et .overlay i index.html), saa Esc, Luk og et klik ved
   siden af lukker den som teorien.
     NK.Periodisk.aabn("Na")   aabner og markerer natrium (eller intet)
     NK.Periodisk.plakat(lag, x, y, b, h, symbol, smal)   den lille plakat i scenen
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    /* Navnene er bogens (1-36 som js/hj.js) */
    var NAVNE = ("hydrogen helium lithium beryllium bor carbon nitrogen oxygen fluor neon natrium magnesium aluminium silicium phosphor svovl chlor argon " +
        "kalium calcium scandium titan vanadium chrom mangan jern cobalt nikkel kobber zink gallium germanium arsen selen brom krypton " +
        "rubidium strontium yttrium zirconium niobium molybdæn technetium ruthenium rhodium palladium sølv cadmium indium tin antimon tellur iod xenon " +
        "cæsium barium lanthan").split(" ");
    var SYM = ("H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr " +
        "Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La").split(" ");
    /* 72-86 og 87-89, 104-118 (lanthanoider og actinoider er udeladt som i bogens figur) */
    var SENERE = [[72, "Hf", "hafnium"], [73, "Ta", "tantal"], [74, "W", "wolfram"], [75, "Re", "rhenium"], [76, "Os", "osmium"],
        [77, "Ir", "iridium"], [78, "Pt", "platin"], [79, "Au", "guld"], [80, "Hg", "kviksølv"], [81, "Tl", "thallium"], [82, "Pb", "bly"],
        [83, "Bi", "bismuth"], [84, "Po", "polonium"], [85, "At", "astat"], [86, "Rn", "radon"],
        [87, "Fr", "francium"], [88, "Ra", "radium"], [89, "Ac", "actinium"], [104, "Rf", "rutherfordium"], [105, "Db", "dubnium"],
        [106, "Sg", "seaborgium"], [107, "Bh", "bohrium"], [108, "Hs", "hassium"], [109, "Mt", "meitnerium"], [110, "Ds", "darmstadtium"],
        [111, "Rg", "røntgenium"], [112, "Cn", "copernicium"], [113, "Nh", "nihonium"], [114, "Fl", "flerovium"], [115, "Mc", "moscovium"],
        [116, "Lv", "livermorium"], [117, "Ts", "tennessin"], [118, "Og", "oganesson"]];

    var E = [];
    SYM.forEach(function (s, i) { E.push({ Z: i < 56 ? i + 1 : 57, s: s, navn: NAVNE[i] }); });
    SENERE.forEach(function (r) { E.push({ Z: r[0], s: r[1], navn: r[2] }); });

    /* Periode og soejle (1-18) ud fra atomnummeret */
    function plads(Z) {
        var start = [1, 3, 11, 19, 37, 55, 87], p = 0;
        while (p < 6 && Z >= start[p + 1]) p++;
        var i = Z - start[p];
        if (p === 0) return { p: 1, k: Z === 1 ? 1 : 18 };
        if (p < 3) return { p: p + 1, k: i < 2 ? i + 1 : i + 11 };
        if (p < 5) return { p: p + 1, k: i + 1 };
        /* Periode 6 og 7: La og Ac i soejle 3, saa springes lanthanoiderne og actinoiderne over */
        if (i < 3) return { p: p + 1, k: i + 1 };
        return { p: p + 1, k: i - 14 + 1 };
    }
    E.forEach(function (e) { var q = plads(e.Z); e.p = q.p; e.k = q.k; });
    var HG = { 1: 1, 2: 2, 13: 3, 14: 4, 15: 5, 16: 6, 17: 7, 18: 8 };
    /* Ikke-metal-siden af trappen (hydrogen er en undtagelse og staar til venstre) */
    var IKKE = { 13: 2, 14: 3, 15: 4, 16: 5, 17: 6, 18: 6 };
    function ikkeMetal(k, p) { return k >= 13 && p <= IKKE[k] && (k === 18 || p >= 2); }

    function html(mark) {
        var h = '<div class="pt-gitter">';
        h += '<div class="pt-hg-titel" style="grid-column:2 / 10;grid-row:1">Hovedgruppe</div><div class="pt-periode-titel" style="grid-column:1;grid-row:3 / 10"><span>Periode</span></div>';
        /* Hovedgruppe 1 og 8 staar over periode 1, de andre over periode 2 */
        Object.keys(HG).forEach(function (k) {
            h += '<div class="pt-hg" style="grid-column:' + (+k + 2) + ';grid-row:' + (+k === 1 || +k === 18 ? 2 : 3) + '">' + HG[k] + "</div>";
        });
        for (var p = 1; p <= 7; p++) h += '<div class="pt-p" style="grid-column:2;grid-row:' + (p + 2) + '">' + p + "</div>";
        h += '<div class="pt-under" style="grid-column:5 / 15;grid-row:5">Undergrupper</div>';
        E.forEach(function (e) {
            var kl = "pt-felt" + (HG[e.k] ? "" : " pt-ug") + (e.s === mark ? " pt-mark" : "");
            if (ikkeMetal(e.k, e.p)) {
                if (!ikkeMetal(e.k - 1, e.p) && e.k >= 13 && e.p >= 2) kl += " pt-trappe-v";
                if (e.p < 7 && !ikkeMetal(e.k, e.p + 1)) kl += " pt-trappe-u";
            }
            h += '<div class="' + kl + '" style="grid-column:' + (e.k + 2) + ";grid-row:" + (e.p + 2) + '"><span class="pt-z">' + e.Z + "</span><b>" + e.s + "</b><span class=\"pt-navn\">" + e.navn + "</span></div>";
        });
        h += "</div>";
        h += '<div class="pt-forklaring"><span><i class="pt-boks"></i>Hovedgrupper</span><span><i class="pt-boks pt-ug"></i>Undergrupper</span><span><i class="pt-streg"></i>Trappen: metaller til venstre, ikke-metaller til højre</span></div>';
        return h;
    }

    function aabn(mark) {
        var o = document.getElementById("periodisk");
        if (!o) return;
        o.querySelector(".pt-indhold").innerHTML = html(mark || "");
        o.classList.add("vis");
        var luk = o.querySelector("[data-luk]");
        if (luk) luk.focus();
    }

    /* Den lille plakat, der haenger i scenen (et lag over laerredet, saa den kan
       aabnes, ogsaa mens kortet stiller et spoergsmaal) */
    function plakat(lag, x, y, b, h, mark, smal) {
        var k = document.createElement("button");
        k.type = "button";
        k.className = "pt-plakat";
        k.style.left = x + "px"; k.style.top = y + "px"; k.style.width = b + "px"; k.style.height = h + "px";
        var mini = '<span class="pt-mini">';
        E.forEach(function (e) {
            if (e.p > 6) return;
            mini += '<i style="grid-column:' + e.k + ";grid-row:" + e.p + '" class="' + (HG[e.k] ? "" : "ug") + '"></i>';
        });
        mini += "</span>";
        if (smal) k.classList.add("smal");
        k.innerHTML = mini + '<span class="pt-plakat-tekst"><b>Det periodiske system</b><span>Klik for at åbne</span></span>';
        k.addEventListener("click", function (ev) { ev.stopPropagation(); aabn(typeof mark === "function" ? mark() : mark); });
        lag.appendChild(k);
        return k;
    }

    NK.Periodisk = { aabn: aabn, plakat: plakat, E: E, ikkeMetal: ikkeMetal, HG: HG };
}());
