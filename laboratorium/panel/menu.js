/* =====================================================================
   panel/menu.js - indholdet af laboratoriepanelet (index.html)

   Det eneste sted, hvor kapitler og forsoeg staar. Et nyt forsoeg er én
   linje i det rigtige kapitel:

     { nr: "B6.6", emne: "eddikesyre", navn: "Eddikesyre i eddike",
       mappe: "kemiol_eddikesyre_ny", tekst: "Én linje om, hvad man skal finde ud af." }

   nr:     afsnittet i Kemibogen, forsoeget hoerer til.
   emne:   koden i linket (index.html#eddikesyre). Maa ikke aendres, naar
           den foerst er i brug.
   mappe:  forsoegets mappe i superlab_ny/.
   vejledning: [navn, sti paa kemibogen.dk] - papirvejledningen i Kemibogen.
           Findes der ingen, skrives feltet ikke. Hoerer der to til, skrives
           den anden i feltet vejledning2.
   Billedet hedder panel/billeder/<emne>.webp (480 x 320).

   Et kapitel uden forsoeg skrives ikke ind. Kapitlerne staar i bogens
   raekkefoelge, og forsoegene i afsnittenes.
   ===================================================================== */
window.LAB_MENU = [
    { niveau: "Kemi C", kapitler: [
        { kode: "C1", navn: "Atomer", forsoeg: [
            { nr: "1.4", emne: "knaldgas", navn: "Knaldgas", mappe: "sc1.3_knaldgas_ny",
              tekst: "Find den blanding af dihydrogen og dioxygen, der giver det højeste knald.",
              vejledning: ["Demoforsøg 1.4a", "c/oevelser/1-4a-hydrogen-og-oxygen.html"] }
        ] },
        { kode: "C2", navn: "Ionforbindelser", forsoeg: [
            { nr: "2.4", emne: "kobber_dibrom", navn: "Kobber og dibrom", mappe: "sc2.6_kobber_dibrom_ny",
              tekst: "Ryst kobber med bromvand, og påvis de ioner, der er dannet.",
              vejledning: ["Demoforsøg 2.4d", "c/oevelser/2-4d-kobber-og-dibrom.html"] }
        ] },
        { kode: "C4", navn: "Organisk kemi C", forsoeg: [
            { nr: "4.3", emne: "substitution", navn: "Substitution i benzin", mappe: "sc6.8_substitution_ny",
              tekst: "Undersøg, hvad lys betyder for reaktionen mellem hexan og dibrom.",
              vejledning: ["Øvelse 4.4", "c/oevelser/4-4-substitution-eller-addition.html"] },
            { nr: "4.6", emne: "fedt_i_chips", navn: "Fedt i chips", mappe: "sc6.9_fedt_i_chips_ny",
              tekst: "Træk fedtet ud af chips med heptan, og beregn fedtindholdet.",
              vejledning: ["Øvelse 4.6a", "c/oevelser/4-6a-fedt-i-chips.html"] }
        ] },
        { kode: "C6", navn: "Koncentration", forsoeg: [
            { nr: "6.3", emne: "saltindhold", navn: "Salt i øjenskyllevand og chips", mappe: "kemiol_mohr_ny",
              tekst: "Bestem saltindholdet ved en Mohrtitrering med sølv(I)nitrat.",
              vejledning: ["Øvelse 6.3a", "c/oevelser/6-3a-mohrtitrering-af-oejenskyllevand.html"],
              vejledning2: ["Øvelse 6.3b", "c/oevelser/6-3b-mohrtitrering-af-chips.html"] }
        ] },
        { kode: "C8", navn: "Redoxreaktioner", forsoeg: [
            { nr: "8.4", emne: "jern_i_staaluld", navn: "Jern i ståluld", mappe: "sc8.6_jern_i_staaluld_ny",
              tekst: "Titrér med kaliumpermanganat, og beregn, hvor meget jern der er i ståluld.",
              vejledning: ["Øvelse 8.4a", "c/oevelser/8-4a-jern-i-staaluld.html"] }
        ] }
    ] },
    { niveau: "Kemi B", kapitler: [
        { kode: "B2", navn: "Kemisk ligevægt", forsoeg: [
            { nr: "B2.4", emne: "jernthiocyanat", navn: "Indgreb i en kemisk ligevægt", mappe: "sb2.4_jernthiocyanat_ny",
              tekst: "Forskyd en ligevægt med stoffer, varme, kulde og fortynding, og se det på farven.",
              vejledning: ["Øvelse B2.4", "b/oevelser/b2-4-indgreb-i-en-kemisk-ligevaegt.html"] },
            { nr: "B2.6", emne: "blyiodid", navn: "Opløselighed af bly(II)iodid", mappe: "sc2.7_blyiodid_ny",
              tekst: "Mål, ved hvilken temperatur bly(II)iodid begynder at udfælde.",
              vejledning: ["Øvelse B2.6", "b/oevelser/b2-6-oploeselighed-af-bly-ii-iodid.html"] }
        ] },
        { kode: "B6", navn: "Syrer og baser", forsoeg: [
            { nr: "B6.6", emne: "eddikesyre", navn: "Eddikesyre i eddike", mappe: "kemiol_eddikesyre_ny",
              tekst: "Bestem, hvor meget eddikesyre der er i eddike, og aflæs pKₛ på titrerkurven.",
              vejledning: ["Øvelse B6.6", "b/oevelser/b6-6-eddikesyre-og-pks.html"] }
        ] },
        { kode: "Tema 8", navn: "Vandforurening", forsoeg: [
            { nr: "T8.7", emne: "haardhed", navn: "Vandets hårdhed", mappe: "kemiol_haardhed_ny",
              tekst: "Bestem, hvor hårdt postevand er, ved at titrere med EDTA.",
              vejledning: ["Øvelse T8.7", "b/temaer/t8-oevelse-vandets-haardhed.html"] }
        ] }
    ] },
    { niveau: "Kemi A", kapitler: [
        { kode: "A6", navn: "Enzymer og biokemi", forsoeg: [
            { nr: "A6.4", emne: "klorin", navn: "Hypochlorit i klorin", mappe: "kemiol_klorin_ny",
              tekst: "Bestem, hvor meget natriumhypochlorit der er i klorin.",
              vejledning: ["Øvelse A6.4a", "a/oevelser/a6-4a-hypochlorit-i-klorin.html"] },
            { nr: "A6.4", emne: "hydrogenperoxid", navn: "Hydrogenperoxid", mappe: "kemiol_hydrogenperoxid_ny",
              tekst: "Bestem, hvor meget hydrogenperoxid der er i 3 % hydrogenperoxid fra apoteket.",
              vejledning: ["Øvelse A6.4b", "a/oevelser/a6-4b-hydrogenperoxid.html"] }
        ] }
    ] }
];
