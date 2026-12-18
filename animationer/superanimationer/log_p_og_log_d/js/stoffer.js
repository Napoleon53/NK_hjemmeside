/* =====================================================================
   stoffer.js - stofferne i fri leg paa fane 2 (18. dec. 2026)

   Listen kommer fra Niels' side "Log P og log D" (logD.html, 17. dec.
   2026), som blev bygget sammen med animationen. Hvert stof har log P og,
   hvis det er en syre eller en base, pKₛ (for en base er det pKₛ for den
   ladede syreform, som i bogen).

   Bogens stoffer har bogens tal (B8.2 og opgaverne B8.2.8 og B8.2.9), saa
   kurverne her er de samme som i bogens figurer:
     acetylsalicylsyre 1,2 og 3,5, ibuprofen 4,0 og 4,4, amfetamin 1,8 og
     9,9, morfin 0,9 og 8,2, lidocain 2,4 og 7,9, paracetamol 0,5,
     koffein −0,10 og glucose −3,0
   De andre tal er litteraturvaerdier: EU-Tidende L 54 (2016), tabel 1
   (referencestofferne til log P-maalinger), OECD's vejledning om log P
   og Pharm. Res. (laegemidlerne). Stoffer med log P over 4,5 er udeladt,
   fordi kurven ikke kan vaere paa grafen.

   Modellen har hoejst én syre-base-ligevaegt pr. stof, og ionen gaar slet
   ikke over i octan-1-ol. Ved meget lave log D er maalte vaerdier derfor
   hoejere end kurven.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, M = NK.Model;

    /* [navn, log P, pKₛ, slags] ; slags: s (syre), b (base), n (hverken syre eller base) */
    var GRUPPER = [
        ["Bogens stoffer", [
            ["Acetylsalicylsyre", 1.2, 3.5, "s", "asa"], ["Ibuprofen", 4.0, 4.4, "s", "ibu"], ["Amfetamin", 1.8, 9.9, "b", "amf"],
            ["Morfin", 0.9, 8.2, "b", "morf"], ["Lidocain", 2.4, 7.9, "b"], ["Paracetamol", 0.5, 9.4, "s"],
            ["Koffein", -0.1, null, "n"], ["Glucose", -3.0, null, "n"]]],
        ["Lægemidler", [
            ["Naproxen", 3.18, 4.15, "s"], ["Diclofenac", 4.26, 4.0, "s"], ["Ketoprofen", 3.1, 4.45, "s"],
            ["Metoprolol", 1.76, 9.67, "b"], ["Atenolol", 0.43, 9.67, "b"], ["Propranolol", 2.58, 9.67, "b"],
            ["Diazepam", 2.82, 3.4, "b"], ["Imipramin", 4.28, 9.2, "b"], ["Verapamil", 3.79, 8.92, "b"],
            ["Ondansetron", 2.8, 7.34, "b"], ["Theophyllin", -0.02, 8.81, "s"]]],
        ["Carboxylsyrer", [
            ["Ethansyre", -0.11, 4.76, "s"], ["Propansyre", 0.33, 4.86, "s"], ["Butansyre", 0.79, 4.83, "s"],
            ["Pentansyre", 1.39, 4.84, "s"], ["Hexansyre", 1.92, 4.85, "s"], ["Heptansyre", 2.42, 4.89, "s"],
            ["Octansyre", 3.05, 4.89, "s"], ["Dodecansyre", 4.2, 5.3, "s"], ["Benzoesyre", 1.9, 4.19, "s"],
            ["3-chlorbenzoesyre", 2.7, 3.82, "s"], ["trans-kanelsyre", 2.1, 4.44, "s"]]],
        ["Phenoler", [
            ["Phenol", 1.5, 9.92, "s"], ["4-methylphenol", 1.9, 10.17, "s"], ["4-chlorphenol", 2.4, 9.1, "s"],
            ["2-nitrophenol", 1.8, 7.17, "s"], ["2,4-dinitrophenol", 1.5, 3.96, "s"], ["2,4,6-trichlorphenol", 3.7, 6.0, "s"]]],
        ["Aromatiske aminer", [
            ["Anilin", 0.9, 4.6, "b"], ["4-chloranilin", 1.8, 4.15, "b"]]],
        ["Hverken syrer eller baser", [
            ["Butanon", 0.3, null, "n"], ["Benzylalkohol", 1.1, null, "n"], ["Acetophenon", 1.7, null, "n"],
            ["Nitrobenzen", 1.9, null, "n"], ["Benzen", 2.1, null, "n"], ["Methylbenzoat", 2.1, null, "n"],
            ["Toluen", 2.7, null, "n"], ["Chlorbenzen", 2.8, null, "n"], ["Naphthalen", 3.6, null, "n"],
            ["Biphenyl", 4.0, null, "n"]]]
    ];

    var SLAGS = { s: "syre", b: "base", n: "neutral" };
    var liste = [], nr = 0;
    GRUPPER.forEach(function (g) {
        g[1].forEach(function (r) {
            var id = r[4] || "db" + (nr++);
            var st = M.STOF[id] || (M.STOF[id] = {});
            st.navn = r[0];
            st.logP = r[1];
            if (r[2] !== null) st.pKs = r[2];
            st.slags = SLAGS[r[3]];
            liste.push({ id: id, gruppe: g[0], navn: r[0] });
        });
    });

    NK.Stoffer = { GRUPPER: GRUPPER.map(function (g) { return g[0]; }), liste: liste };
}());
