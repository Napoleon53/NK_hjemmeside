/* =====================================================================
   formel.js - fra ladninger til formel og reaktionsskema (M15)

   Den gamle sc2.5 kunne skrive formlen for et salt ud af de to ioners
   ladninger: de mindste hele tal, der faar ladningerne til at gaa op, og
   saa en formel med saenkede tal og parentes om en sammensat ion. K1
   kaldte det det mest genbrugelige stykke kode i alle syv gamle mapper,
   og derfor staar det nu i motoren i stedet for i ét forsoeg.

       NK.Formel.af("Ag+", "SO42-")        ->  Ag₂SO₄
       NK.Formel.af("Ba2+", "PO43-")       ->  Ba₃(PO₄)₂
       NK.Formel.skema("Ag+", "PO43-")     ->  3 Ag⁺(aq) + PO₄³⁻(aq) → Ag₃PO₄(s)

   ----- Hvad en ion er her --------------------------------------------
   Et navn i stoftabellen ("SO42-"), eller et objekt med de tre ting,
   der skal bruges: { formel: "SO₄", q: -2, atomer: { S: 1, O: 4 } }.
   Det sidste er, saa en ion, tabellen endnu ikke har, kan skrives - og
   saa selvtesten kan proeve alle fjorten bundfald fra sc2.5, uden at
   K10's ioner skal ind i tabellen foer tid.

   **Parentesen er ikke et flag, men et regnestykke.** En ion faar
   parentes om sig, naar den bestaar af mere end ét atom OG der er mere
   end én af den: (PO₄)₂ og (OH)₂, men SO₄ og Cl₂. Det staar i
   `atomer`, som hvert stof i tabellen allerede har, fordi reaktionerne
   afstemmes med det. Ingen behoever at saette et »sammensat«-flag, og
   ingen kan glemme det.

   ----- Den anden vej ind: gitteret ------------------------------------
   Krystallen i zoomboblen bygger sin formelenhed af `Stof.gitter`, altsaa
   af ionerne og deres antal. `NK.Formel.afDele` gaar den vej, saa et nyt
   bundfald ikke skal have sin formel skrevet i haanden:

       NK.Formel.afDele(NK.Stof.gitter("PbI2(s)").dele)  ->  PbI₂
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var F = {};
    NK.Formel = F;

    /* Ionen, som de tre ting formlen har brug for. Et navn slaas op i
       stoftabellen; et objekt bruges, som det er. */
    F.ion = function (x) {
        if (x && typeof x === "object") return x;
        var s = NK.Stof.STOFFER[x];
        if (!s) throw new Error("ukendt ion: " + x);
        return s;
    };

    /* Er ionen sammensat af mere end ét atom? Det afgoer, om den skal have
       parentes om sig, naar der er mere end én af den. */
    F.sammensat = function (x) {
        var ion = F.ion(x), n = 0, a;
        if (!ion.atomer) return false;
        for (a in ion.atomer) if (Object.prototype.hasOwnProperty.call(ion.atomer, a)) n += ion.atomer[a];
        return n > 1;
    };

    /* Ionen, som den skrives med ladning: PO₄³⁻ */
    F.ionTekst = function (x) {
        var ion = F.ion(x);
        return ion.formel + NK.ladningHaevet(ion.q);
    };

    /* De mindste hele tal, der faar ladningerne til at gaa op. To ioner
       med samme fortegn har ingen loesning - det er en fejl i kaldet og
       ikke et tomt svar. */
    F.koefficienter = function (kat, an) {
        var qk = F.ion(kat).q, qa = -F.ion(an).q;
        if (!(qk > 0) || !(qa > 0)) throw new Error("formel: kationen skal vaere positiv og anionen negativ");
        var g = NK.gcd(qk, qa);
        return { kat: qa / g, an: qk / g };
    };

    /* Ét led i formlen: ionen med sit antal, i parentes hvis den er
       sammensat og der er mere end én */
    function led(x, n) {
        var ion = F.ion(x);
        if (n <= 1) return ion.formel;
        return (F.sammensat(ion) ? "(" + ion.formel + ")" : ion.formel) + NK.saenket(n);
    }
    F.led = led;

    /* Formlen for p kationer og n anioner: Ba₃(PO₄)₂ */
    F.medTal = function (kat, p, an, n) { return led(kat, p) + led(an, n); };

    /* Formlen for saltet af de to ioner, regnet af deres ladninger */
    F.af = function (kat, an) {
        var k = F.koefficienter(kat, an);
        return F.medTal(kat, k.kat, an, k.an);
    };

    /* Fra gitterets dele: [{ navn, antal }] - kationerne foerst, som en
       formel skrives dem. Delene kommer fra Stof.gitter og er
       reaktionens egne koefficienter, saa de er allerede de mindste hele
       tal; her skrives de bare op. */
    F.afDele = function (dele) {
        if (!dele || !dele.length) return "";
        /* Krystalvand skrives sidst med en prik: K₂C₂O₄·H₂O */
        var vand = dele.filter(function (d) { return d.navn === "H2O"; })[0];
        if (vand) return F.afDele(dele.filter(function (d) { return d !== vand; })) + "·" + (vand.antal > 1 ? vand.antal + " " : "") + "H₂O";
        var liste = dele.map(function (d) { return { ion: F.ion(d.navn), antal: d.antal }; });
        liste.sort(function (a, b) { return (b.ion.q > 0) - (a.ion.q > 0); });
        return liste.map(function (d) { return led(d.ion, d.antal); }).join("");
    };

    /* Det afstemte reaktionsskema for en faeldning:
       3 Ag⁺(aq) + PO₄³⁻(aq) → Ag₃PO₄(s) */
    F.skema = function (kat, an) {
        var k = F.koefficienter(kat, an);
        function side(x, n) { return (n > 1 ? n + " " : "") + F.ionTekst(x) + "(aq)"; }
        return side(kat, k.kat) + " + " + side(an, k.an) + " → " + F.af(kat, an) + "(s)";
    };

    /* Er skemaet afstemt? Bruges af selvtesten: atomerne og ladningen
       skal gaa op paa begge sider. Svaret er tallene, ikke et ja/nej, saa
       en fejl kan laeses. */
    F.regnskab = function (kat, an) {
        var k = F.koefficienter(kat, an);
        var ki = F.ion(kat), ai = F.ion(an), ud = {}, s;
        function tael(ion, antal) {
            for (s in ion.atomer) if (Object.prototype.hasOwnProperty.call(ion.atomer, s)) ud[s] = (ud[s] || 0) + ion.atomer[s] * antal;
        }
        tael(ki, k.kat);
        tael(ai, k.an);
        return { atomer: ud, q: ki.q * k.kat + ai.q * k.an, koef: k };
    };
}());
