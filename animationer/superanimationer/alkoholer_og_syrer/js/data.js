/* =====================================================================
   data.js - stofferne (modellen) og de faste tekster

   MODELLEN. Et molekyle er en kaede med n carbonatomer (0 til 8) og en
   gruppe: H (alkan), OH (alkohol) eller COOH (carboxylsyre). Carbonatomet
   i COOH taeller med, saa en syre har n + 1 carbonatomer i alt (hoejst 8).
   Med n = 0 staar der kun et H foran gruppen: H−H er dihydrogen, H−OH er
   vand og H−COOH er methansyre. Glycerol er et fast molekyle (fane 3).

   OH sidder for enden af kaeden, medmindre stoffet har i (carbonatomets
   plads i kaeden fra venstre, 0 til n − 1). Tallet i navnet er
   carbonatomets nummer talt fra den ende, OH sidder naermest: propan-2-ol
   har OH paa det midterste carbonatom (bogens eksempel i 4.5).

   D.stof(g, n, i) giver alt om stoffet: navn, stofklasse, kogepunkt,
   tilstand ved 20 °C og opløselighed i vand. Opløseligheden regnes af
   bogens tommelfingerregel (afsnit 3.4 og 4.5): der skal 4 carbonatomer
   til at ophaeve virkningen af én polaer gruppe. Faerre end 4 pr. gruppe:
   ét lag. Praecis 4: paa graensen, kun delvist. Flere: to lag.

   Kogepunkterne er ved 1 atm fra CRC Handbook of Chemistry and Physics,
   afrundet til hele grader. Propan −42, ethanol 78 og methansyre 101 °C
   er bogens tabel i 4.5. Alkanerne er de samme som i bogens figur i 4.1.

   Opgaverne staar i js/opgaver.js. Runde T33 (8. dec. 2026): hele
   animationen er bygget om paa ../faelles/opgavemotor.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    /* ----- Stofferne ------------------------------------------------------------------- */
    D.MAKS_C = 8;
    D.STAMME = ["", "meth", "eth", "prop", "but", "pent", "hex", "hept", "oct"];

    /* Kogepunkt i °C efter antal carbonatomer i alt (indeks 1 til 8). OH2 er
       alkoholerne med OH paa carbonatom 2 (propan-2-ol 82, butan-2-ol 99 ...) */
    D.KP = {
        H: [null, -162, -89, -42, -1, 36, 69, 98, 126],
        OH: [null, 65, 78, 97, 118, 138, 158, 176, 195],
        OH2: [null, null, null, 82, 100, 119, 140, 159, 180],
        OH3: [null, null, null, null, null, 115, 135, 156, 175],
        OH4: [null, null, null, null, null, null, null, 156, 176],
        COOH: [null, 101, 118, 141, 164, 186, 205, 223, 239]
    };

    D.KLASSE = { H: "alkan", OH: "alkohol", COOH: "carboxylsyre" };

    /* Navne, eleverne kender fra bogens tabeller i 4.5 */
    D.KENDT = {
        alkohol1: "træsprit",
        alkohol2: "håndsprit",
        carboxylsyre1: "myresyre",
        carboxylsyre2: "eddikesyre",
        carboxylsyre4: "smørsyre"
    };

    D.STUE = 20;   /* stuetemperatur, °C */

    /* Den laengste kaede, gruppen tillader: syren har et carbonatom i COOH */
    D.maksN = function (g) { return g === "COOH" ? D.MAKS_C - 1 : D.MAKS_C; };

    /* Opløseligheden efter tommelfingerreglen: "ja", "delvist" eller "nej" */
    D.oploeselig = function (C, polaere) {
        if (!polaere) return "nej";
        var pr = C / polaere;
        if (pr < 4) return "ja";
        if (pr === 4) return "delvist";
        return "nej";
    };

    function stort(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    D.stort = stort;

    /* Tallet i navnet paa en alkohol med OH paa plads i (fra venstre) i en kaede med n */
    D.ohNr = function (n, i) {
        if (i === undefined || i === null) return 1;
        return Math.min(i + 1, n - i);
    };

    D.stof = function (g, n, i) {
        if (g === "glycerol") {
            return {
                id: "glycerol", g: "glycerol", n: 3, C: 3, navn: "glycerol", Navn: "Glycerol", klasse: "alkohol",
                stamme: "prop", endelse: "", polaere: 3, kp: 290, opl: "ja", tilstand: "væske",
                kendt: "tre OH-grupper", organisk: true
            };
        }
        var s = { g: g, n: n, organisk: true, kendt: "" };
        if (g === "OH" && i !== undefined && i !== null && n >= 3 && i !== n - 1) s.i = i;
        if (n === 0 && g === "H") {
            s.id = "dihydrogen"; s.C = 0; s.navn = "dihydrogen"; s.klasse = "ikke organisk";
            s.polaere = 0; s.kp = -253; s.opl = "nej"; s.organisk = false;
        } else if (n === 0 && g === "OH") {
            s.id = "vand"; s.C = 0; s.navn = "vand"; s.klasse = "ikke organisk";
            s.polaere = 1; s.kp = 100; s.opl = "vand"; s.organisk = false;
        } else {
            var C = n + (g === "COOH" ? 1 : 0);
            s.C = C;
            s.klasse = D.KLASSE[g];
            s.stamme = D.STAMME[C] + "an";
            var nr = g === "OH" ? D.ohNr(n, s.i) : 0;
            s.nr = nr;
            s.id = s.klasse + C + (nr > 1 ? "-" + nr : "");
            if (g === "H") s.endelse = "";
            else if (g === "OH") s.endelse = C <= 2 ? "ol" : "-" + nr + "-ol";
            else s.endelse = "syre";
            s.navn = s.stamme + s.endelse;
            s.polaere = g === "H" ? 0 : 1;
            s.kp = g === "OH" && nr > 1 ? D.KP["OH" + nr][C] : D.KP[g][C];
            s.opl = D.oploeselig(C, s.polaere);
            s.kendt = D.KENDT[s.id] || "";
        }
        s.tilstand = s.kp < D.STUE ? "gas" : "væske";
        s.Navn = stort(s.navn);
        return s;
    };

    /* Alle de stoffer, eleven kan bygge (til selvtesten og spillet) */
    D.alle = function () {
        var ud = [];
        ["H", "OH", "COOH"].forEach(function (g) {
            for (var n = 0; n <= D.maksN(g); n++) {
                ud.push(D.stof(g, n));
                if (g === "OH") for (var i = 1; i < n - 1; i++) if (D.ohNr(n, i) === i + 1) ud.push(D.stof(g, n, i));
            }
        });
        return ud;
    };

    /* Teksten under glasset paa fane 3 */
    D.OPL_TEKST = {
        ja: ["Ét lag", "Stofferne blandes."],
        delvist: ["Kun delvist", "To lag, men noget opløses."],
        nej: ["To lag", "Stofferne blandes ikke."],
        gas: ["En gas", "Den bobler ud af vandet."],
        vand: ["Ét lag", "Vand blandes med vand."]
    };
    D.oplNoegle = function (s) {
        if (s.opl === "vand") return "vand";
        if (s.tilstand === "gas") return "gas";
        return s.opl;
    };

    /* Et kogepunkt som tekst: −89 °C */
    D.grader = function (t) { return (t < 0 ? "−" + Math.abs(t) : String(t)) + " °C"; };

    /* Beskederne, naar vandet glider tilbage i luppen paa fane 3 (R11: en stille oplysning) */
    D.VAND_BESKED = {
        kaede: "Vandet hænger ikke fast på kæden. Prøv et andet sted.",
        upolaer: "Vandet hænger ikke fast på et stof uden en polær gruppe.",
        optaget: "Der hænger allerede et vandmolekyle her. Prøv et andet sted.",
        andet: "Prøv et andet sted på molekylet.",
        polaerPaaKaede: "Kæden har kun C og H. Vandet hænger ikke fast på kæden.",
        upolaerPaaGruppe: "Vandet hænger fast ved OH-gruppen. Den er ikke upolær."
    };

    /* Beskeder fra byggepladen */
    D.kortest = "Kæden kan ikke blive kortere.";
    D.laengst = "Kæden kan ikke blive længere her. Den længste har 8 carbonatomer i alt.";
    D.PAASKE = {
        vand: "Uden carbonatomer er H−OH vand. Vand er ikke et organisk stof, men har også en OH-gruppe.",
        dihydrogen: "Uden carbonatomer er H−H dihydrogen, en gas, der koger ved −253 °C."
    };

    NK.Data = D;
}());
