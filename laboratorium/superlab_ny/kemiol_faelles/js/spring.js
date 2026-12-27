/* =====================================================================
   spring.js - direkte til Del 2 (alle fire titreringer)

   Den, der ikke vil lave titreringen af standarden, kan gaa direkte til
   Del 2. Trinnene i Del 1 regnes for sprunget over, og eleven faar den
   praecise koncentration i buretten oplyst. Buretten skal stadig fyldes.
   Det staar i M.TILSTAND.sprunget = { tal, tekst } og gemmes med
   forloebet. Start forfra giver hele oevelsen igen.

   Er Del 1 begyndt, men ikke titreret faerdig, ryddes bordet, og det
   kraever et klik mere. Er den titreret, bliver tallene staaende.
   Filen indlaeses efter maaling.js, regnestykke.js og trin.js.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, R = NK.REGN, T = NK.TEKST.spring, SP = NK.SPRING = {};
    var sikker = null;

    SP.er = function () { return M.TILSTAND.sprunget || null; };
    /* Koncentrationen som eleven kender den: oplyst eller beregnet */
    SP.konc = function () { return SP.er() || R.SVAR.cgen || R.SVAR.c1 || null; };
    SP.formel = function () { return NK.FORSOEG && NK.FORSOEG.fast ? NK.FORSOEG.fast.ud : R.OPG.filter(function (o) { return o.id === "c1"; })[0].ud; };
    /* Hoerer trinnet til den del, der er sprunget over? */
    SP.skjult = function (x) { return !!SP.er() && x.afsnit === NK.FORMAAL.DELE[0]; };
    SP.kan = function (s) { var t = s.forloeb.nuTrin(); return !!t && NK.FORMAAL.DELE.length > 1 && t.afsnit === NK.FORMAAL.DELE[0]; };
    SP.knaptekst = function () { return sikker ? T.sikker : T.knap; };

    function del1(s, fn) { s.forloeb.trin.forEach(function (x) { if (x.afsnit === NK.FORMAAL.DELE[0]) fn(x); }); }
    function titreret() { return M.har("b1e") && (!M.ekstra("b") || M.har("b2e")); }
    function begyndt(s) {
        var n = NK.Beholder.samlet(s.bord().g.baad).n, ja = Object.keys(M.POSTER).length > 0 || !!M.TILSTAND.begyndt_b1 ||
            Object.keys(n).some(function (x) { return n[x] > 1; });
        del1(s, function (x) { if (s.forloeb.erGjort(x.id) && !/^(fyld|spids)$/.test(x.id)) ja = true; });
        return ja;
    }
    /* Et klik paa Gaa direkte til Del 2. Svaret er, om eleven er i Del 2 */
    SP.klik = function (s, vis) {
        if (!SP.kan(s)) return false;
        if (!titreret() && begyndt(s)) {
            if (!sikker) {
                sikker = window.setTimeout(function () { sikker = null; vis(); }, 5000);
                vis();
                return false;
            }
            s.startForfra();
        }
        window.clearTimeout(sikker); sikker = null;
        var o = R.OPG.filter(function (x) { return x.id === "c1"; })[0], f = NK.FORSOEG && NK.FORSOEG.fast, c = f ? f.tal : M.rund(NK.FLASKER.c, o.dec);
        M.TILSTAND.sprunget = { tal: c, tekst: f ? f.tekst : M.komma(c, o.dec) + " " + o.enhed };
        M.TILSTAND["formaal_" + NK.FORMAAL.DELE[0]] = true;
        del1(s, function (x) { s.forloeb.gjort[x.id] = true; });
        s.forloeb.faerdig = false;
        NK.FORMAAL.nyDel(NK.FORMAAL.DELE[1]);
        vis();
        if (s.gemNu) s.gemNu();
        return true;
    };

    /* Den oplyste koncentration bruges i beregningerne */
    ["cT", "cNaOH"].forEach(function (navn) {
        var f = R[navn];
        if (f) R[navn] = function () { return SP.er() ? SP.er().tal : f.call(R); };
    });
    var aabent = R.aabent, vis = R.vis, slet = M.sletKolonne, genopret = M.genopret;
    R.aabent = function (afsnit) { return afsnit === "b" && SP.er() ? false : aabent.call(R, afsnit); };
    R.vis = function (boks, efterSvar) {
        vis.call(R, boks, efterSvar);
        var v = SP.er() && boks.querySelector(".regn-venter");
        if (!v) return;
        v.textContent = T.oplyst;
        var af = boks.querySelector('[data-afsnit="e"]') || boks.querySelectorAll(".regn-afsnit")[1], v2 = af && af.querySelector(".regn-venter");
        if (v2) v2.textContent = T.venter;
        var p = document.createElement("p");
        p.className = "regn-linje";
        p.innerHTML = SP.formel() + " = <b>" + SP.er().tekst + "</b>";
        v.parentNode.appendChild(p);
    };
    /* Laves en titrering fra Del 1 om, er den ikke laengere sprunget over */
    M.sletKolonne = function (k, forloeb) {
        if (k.charAt(0) !== "e") delete M.TILSTAND.sprunget;
        slet.call(M, k, forloeb);
    };
    M.genopret = function (forloeb, bord) {
        var sp = SP.er(), A = NK.FORMAAL.DELE[0];
        if (!sp) return genopret.call(M, forloeb, bord);
        /* Del 1 er ikke halvt faerdig, den er sprunget over */
        forloeb.trin.forEach(function (x) { if (x.afsnit === A) delete forloeb.gjort[x.id]; });
        var om = genopret.call(M, forloeb, bord);
        M.TILSTAND.sprunget = sp;
        forloeb.trin.forEach(function (x) { if (x.afsnit === A) forloeb.gjort[x.id] = true; });
        if (M.naaet ? !M.naaet("e1") : !M.har("e1e") && M.vist("e1e") === null) delete forloeb.gjort.fyldE;
        return om;
    };
    var H = NK.TRIN;
    if (H) {
        var tit = H.titreret;
        H.titreret = function (k) { return (k === "b" && !!SP.er()) || tit(k); };
    }
}());
