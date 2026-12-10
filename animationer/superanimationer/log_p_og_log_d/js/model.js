/* =====================================================================
   model.js - stofferne og log D (runde T31, 6. dec. 2026)

   Bogens B8.3 Log P og log D. Tallene er bogens:
     * laegemidlet i b8-fordeling-octanol: 10 kugler i octanol og 1 i vand
       (1 kugle = 0,0010 M), K_F = 10 og log P = 1
     * log P-skalaen (b8-logp-skala): glucose −3, paracetamol 0,5,
       acetylsalicylsyre 1,2, ibuprofen 4
     * acetylsalicylsyre log P 1,2 og pKₛ 3,5 (b8-logd-kurve), amfetamin
       log P 1,8 og pKₛ 9,9 for ionen (b8-logd-syre-base), ibuprofen
       pKₛ 4,4 (opgave B8.3.6), morfin log P 0,9 og pKₛ 8,2 (B8.3.7)
     * kroppen: mavesækken pH 1,5 (bogens eksempel), tyndtarmen pH 6,5 og
       blodet pH 7,4 (opgave B8.3.8)

   For en syre er log D = log P − log(1 + 10^(pH − pKₛ)) og for en base
   log D = log P − log(1 + 10^(pKₛ − pH)). Ionen gaar slet ikke over i
   octan-1-ol, som formlen antager.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var M = {};

    M.STOF = {
        laeg: { navn: "Lægemidlet", logP: 1, slags: "neutral" },
        para: { navn: "Paracetamol", logP: 0.5, slags: "neutral", mol: "para" },
        glu: { navn: "Glucose", logP: -3, slags: "neutral", mol: "glu" },
        ibu: { navn: "Ibuprofen", logP: 4.0, pKs: 4.4, slags: "syre", mol: "ibu" },
        asa: { navn: "Acetylsalicylsyre", logP: 1.2, pKs: 3.5, slags: "syre", mol: "asaHA" },
        amf: { navn: "Amfetamin", logP: 1.8, pKs: 9.9, slags: "base", mol: "amfB" },
        morf: { navn: "Morfin", logP: 0.9, pKs: 8.2, slags: "base" },
        syre: { navn: "Syren", logP: 1, pKs: 5, slags: "syre" }
    };

    M.STEDER = [
        { id: "mave", navn: "mavesæk", Navn: "Mavesæk", pH: 1.5 },
        { id: "tarm", navn: "tyndtarm", Navn: "Tyndtarm", pH: 6.5 },
        { id: "blod", navn: "blod", Navn: "Blod", pH: 7.4 }
    ];
    M.sted = function (id) { return M.STEDER.filter(function (s) { return s.id === id; })[0]; };

    function log10(x) { return Math.log(x) / Math.LN10; }
    M.log10 = log10;

    /* Den del af stoffet i vandet, der er ladet */
    M.ladet = function (st, pH) {
        if (st.slags === "syre") return 1 / (1 + Math.pow(10, st.pKs - pH));
        if (st.slags === "base") return 1 / (1 + Math.pow(10, pH - st.pKs));
        return 0;
    };
    M.logD = function (st, pH) {
        if (st.slags === "syre") return st.logP - log10(1 + Math.pow(10, pH - st.pKs));
        if (st.slags === "base") return st.logP - log10(1 + Math.pow(10, st.pKs - pH));
        return st.logP;
    };
    /* Tilnaermelsen ud fra kurvens rette dele */
    M.tilnaerm = function (st, pH) {
        if (st.slags === "syre") return st.logP - Math.max(0, pH - st.pKs);
        if (st.slags === "base") return st.logP - Math.max(0, st.pKs - pH);
        return st.logP;
    };

    /* Formerne: den uladede og den ladede */
    M.former = function (st) {
        if (st.slags === "syre") return { u: "S", ion: "B^-" };
        if (st.slags === "base") return { u: "B", ion: "S^+" };
        return { u: "X", ion: null };
    };

    /* N molekyler fordelt mellem octanol og vand ved pH (lige store rumfang):
       { o: { S: 11 }, v: { S: 1, "B^-": 0 } }. Uden pH regnes med log P. */
    M.fordeling = function (st, pH, N) {
        var f = M.former(st), D = Math.pow(10, pH === null || pH === undefined ? st.logP : M.logD(st, pH));
        var no = Math.round(N * D / (1 + D)), nv = N - no;
        var ni = f.ion && pH !== null && pH !== undefined ? Math.round(nv * M.ladet(st, pH)) : 0;
        var ud = { o: {}, v: {} };
        if (no) ud.o[f.u] = no;
        if (nv - ni) ud.v[f.u] = nv - ni;
        if (ni) ud.v[f.ion] = ni;
        return ud;
    };

    NK.Model = M;
}());
