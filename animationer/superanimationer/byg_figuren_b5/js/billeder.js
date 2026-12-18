/* =====================================================================
   billeder.js - bogens nye tegninger og kugler (30. nov. 2026)

   NK.BIL(g, navn, x, y, b) saetter bil/<navn>.webp ind med oeverste
   venstre hjoerne i (x, y) og bredden b. Billederne er bogens egne
   (Kemibogen/vaerktoej/fotos/c-figurer) med gennemsigtig baggrund.
   NK.BO tegner kugler med dybde og ioner som i bogens nye figurer
   (bold og ti_kugle i vaerktoej/lav_figurer.py). Filen er ens i alle
   Byg figuren-mapper paa naer maalene i NK.BIL_MAAL.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, SV = NK.SV;

    NK.BIL_MAAL = {"b5-spektrofotometer": [1400, 424], "b5-sf-kuvette": [106, 267], "b5-lampe": [366, 291], "b5-kuvette-roed": [108, 298], "b5-oeje": [372, 305], "b5-std-0": [159, 477], "b5-std-1": [158, 477], "b5-std-2": [158, 478], "b5-std-3": [159, 479], "b5-std-4": [159, 479], "b5-std-5": [159, 479], "b5-std-proeve": [159, 479], "b5-std-flaske": [400, 917], "b5-kuv-gul": [120, 407], "b5-kuv-orange": [120, 423]};

    NK.BIL = function (g, navn, x, y, b, attr) {
        var m = NK.BIL_MAAL[navn], o = { x: x, y: y, width: b, height: b * m[1] / m[0], href: "bil/" + navn + ".webp", preserveAspectRatio: "none" };
        return SV.el("image", Object.assign(o, attr || {}), g);
    };
    NK.BIL_H = function (navn, b) { var m = NK.BIL_MAAL[navn]; return b * m[1] / m[0]; };

    var BO = NK.BO = {};
    var FARVER = {
        O: ["#f4998a", "#d4493b", "#8e2017", "#ab3a2e"], H: ["#ffffff", "#eef1f3", "#b3bec6", "#d0d8dd"],
        C: ["#939ba2", "#4b5258", "#1d2226", "#3b4147"], N: ["#9db6f3", "#4a6bcb", "#22398a", "#3c58ad"],
        S: ["#ffee9c", "#ecc83a", "#a67c0c", "#c79e28"], P: ["#ffcd97", "#ea9138", "#a3560f", "#c67622"],
        neutron: ["#f6f8fa", "#c2cad0", "#7a848d", "#9aa4ad"], elektron: ["#cfe0fb", "#6f9ae0", "#2f5aa6", "#4a74bd"]
    };
    var IONER = { pos: ["#fde3dc", "#f7b9a9", "#e88d77", "#b04a34"], neg: ["#cfe1f9", "#9dc2f0", "#6f9fdc", "#3f6cae"],
        sand: ["#f8eedb", "#eeddbd", "#d9c094", "#a88d5f"], hydron: ["#ffc48a", "#f6994a", "#e07a22", "#b85c14"],
        kal: ["#fdeac9", "#f6cb86", "#dfa24e", "#a8701e"], jod: ["#ece0fa", "#cdb2ee", "#a685d6", "#6a4ea0"] };

    function defs() {
        var rod = document.querySelector("#faelles-defs defs");
        if (!rod || document.getElementById("bo-sk")) return;
        function rg(id, a, stop) {
            var e = SV.el("radialGradient", Object.assign({ id: id }, a), rod);
            stop.forEach(function (s) { SV.el("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s[2] === undefined ? 1 : s[2] }, e); });
        }
        Object.keys(FARVER).forEach(function (n) {
            var f = FARVER[n];
            rg("bo-" + n, { cx: "50%", cy: "50%", r: "50%", fx: "36%", fy: "30%" }, [["0", f[0]], ["0.42", f[1]], ["0.88", f[2]], ["1", f[3]]]);
        });
        Object.keys(IONER).forEach(function (n) {
            var f = IONER[n];
            rg("io-" + n, { cx: "38%", cy: "32%", r: "80%" }, [["0", f[0]], ["0.6", f[1]], ["1", f[2]]]);
        });
        rg("bo-sk", {}, [["0.72", "#1b2226", 0.42], ["1", "#1b2226", 0]]);
        rg("bo-gl", {}, [["0", "#ffffff", 0.8], ["1", "#ffffff", 0]]);
    }

    /* En kugle med dybde. Kaldes som SV.kugle; andre farver gaar videre dertil */
    BO.kugle = function (foraelder, x, y, r, slags, tegn, attr) {
        if (!FARVER[slags]) return SV.kugle(foraelder, x, y, r, slags, tegn, attr);
        defs();
        var g = SV.g(foraelder, attr);
        SV.el("circle", { cx: x + 0.05 * r, cy: y + 0.09 * r, r: 1.16 * r, fill: "url(#bo-sk)" }, g);
        SV.el("circle", { cx: x, cy: y, r: r, fill: "url(#bo-" + slags + ")" }, g);
        SV.el("ellipse", { cx: x - 0.3 * r, cy: y - 0.38 * r, rx: 0.36 * r, ry: 0.25 * r, fill: "url(#bo-gl)" }, g);
        if (tegn) SV.tekst(g, x, y + r * 0.36, tegn, { "font-size": r * (tegn.length > 1 ? 0.85 : 1.05), "font-weight": 700,
            fill: slags === "O" || slags === "C" || slags === "N" ? "#ffffff" : "#2b3036" });
        return g;
    };
    /* Et molekyle af kugler [x, y, r, slags], drejet v grader, saa lyset stadig kommer ovenfra */
    BO.gruppe = function (foraelder, x, y, v, dele, s, op) {
        var g = SV.g(foraelder, op ? { opacity: op } : null), c = Math.cos(v * Math.PI / 180), n = Math.sin(v * Math.PI / 180);
        dele.forEach(function (d) { BO.kugle(g, x + s * (d[0] * c - d[1] * n), y + s * (d[0] * n + d[1] * c), d[2] * s, d[3]); });
        return g;
    };
    BO.VAND = [[-7.6, 6.2, 5.6, "H"], [7.6, 6.2, 5.6, "H"], [0, 0, 9, "O"]];
    BO.CO2 = [[-17, 0, 10, "O"], [17, 0, 10, "O"], [0, 0, 9.4, "C"]];

    /* En mat ion som i bogen (ti_kugle) og en pille (ti_pille) */
    BO.ion = function (foraelder, x, y, r, tekst, slags, fs) {
        defs();
        var g = SV.g(foraelder);
        SV.el("circle", { cx: x, cy: y + 1.5, r: r, fill: "#26333b", opacity: 0.16 }, g);
        SV.el("circle", { cx: x, cy: y, r: r, fill: "url(#io-" + slags + ")", stroke: IONER[slags][3], "stroke-width": 1 }, g);
        fs = fs || r * 0.82;
        if (tekst) SV.tekst(g, x, y + fs * 0.35, tekst, { "font-size": fs, "font-weight": 700, fill: "#14201f" });
        return g;
    };
    BO.pille = function (foraelder, x, y, b, h, tekst, slags, fs, dx) {
        defs();
        var g = SV.g(foraelder);
        SV.el("rect", { x: x - b / 2, y: y - h / 2 + 1.5, width: b, height: h, rx: h / 2, fill: "#26333b", opacity: 0.16 }, g);
        SV.el("rect", { x: x - b / 2, y: y - h / 2, width: b, height: h, rx: h / 2, fill: "url(#io-" + slags + ")", stroke: IONER[slags][3], "stroke-width": 1 }, g);
        SV.tekst(g, x + (dx || 0), y + fs * 0.35, tekst, { "font-size": fs, "font-weight": 700, fill: "#14201f" });
        return g;
    };
}());
