/* =====================================================================
   niveauer.js - tre faner (Niels 10. dec. 2026; foer Let, Middel, Svær)

   Introduktion     (id "tabel")  eleven finder de nye par i tabellen og
                                  siger, hvad der falder ud; ionerne er
                                  givet, og formlen og ionskemaet vises
   Ionskemaet       (id "vaelg")  fire trin med svarmuligheder; fra
                                  bundfaldet er fundet, staar kun
                                  ionskemaet paa tavlen
   Reaktionsskemaet (id "skriv")  bogens fire trin, eleven skriver selv:
                                  ionerne, de to nye par i tabellen,
                                  formlerne og hele reaktionsskemaet

   Et trin med givet() klares af sig selv. Svarknapperne vaelger kun;
   motoren (js/opgave.js) kalder bedoem, naar der trykkes Indsend svar.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var F = NK.Formel;

    function ionT(ion) { return D.ionTekst(ion); }

    /* ----- Valg af opgave -------------------------------------------------- */
    function fri(niv, liste) {
        var ud = liste.filter(function (p) { return niv.seneste.indexOf(p.noegle) < 0; });
        return ud.length ? ud : liste;
    }

    /* Niveau 1: mest par med ét bundfald, men ogsaa blandinger uden
       bundfald og nogle faa med to. */
    function vaelgBlandet(niv) {
        var r = Math.random();
        var udfald = r < 0.55 ? "en" : (r < 0.85 ? "ingen" : "begge");
        return NK.tilfaeldig(fri(niv, D.PAR.filter(function (p) { return p.udfald === udfald; })));
    }

    /* Niveau 2 og 3: altid ét bundfald. De svaere forhold (3 : 1, 3 : 2)
       kommer foerst, naar de lette er loest. */
    function vaelgEt(niv) {
        var loft = Math.min(3, 1 + Math.floor(niv.loest / 2));
        var alle = D.PAR.filter(function (p) { return p.udfald === "en" && p.trin <= loft; });
        var dette = alle.filter(function (p) { return p.trin === loft; });
        return NK.tilfaeldig(fri(niv, Math.random() < 0.7 && dette.length ? dette : alle));
    }

    /* ----- Beskeder, der gaar igen ---------------------------------------- */
    function ikkeHer(o, k, a) {
        var mangler = [D.ion(k), D.ion(a)].filter(function (i) { return o.ioner.indexOf(i) < 0; });
        if (mangler.length === 2) return "Hverken " + ionT(mangler[0]) + " eller " + ionT(mangler[1]) + " er med i blandingen.";
        return "Der er ingen " + ionT(mangler[0]) + " i blandingen.";
    }

    function gammelt(o, k, a) {
        var S = D.salt(k, a);
        return ionT(S.kat) + " og " + ionT(S.an) + " var sammen i flasken med " + S.formel
            + " i forvejen. Find en ny partner til " + ionT(S.kat) + ".";
    }

    function nyePar(o) {
        return o.nye.map(function (n) { return ionT(n.salt.kat) + " + " + ionT(n.salt.an); }).join(" og ");
    }

    function tilskuerTekst(o) {
        return o.tilskuere.map(ionT).join(" og ");
    }

    /* ----- Faelles: de to nye par i tabellen (fane 1 og 3) ------------------ */
    /* Et klik i tabellen. Er begge nye par fundet, kaldes begge(tekst). */
    function klikNytPar(niv, k, a, begge) {
        var o = niv.o, ny = D.nytPar(o, k, a);
        if (ny) {
            if (niv.s.fundne.indexOf(ny) >= 0) return;
            niv.s.fundne.push(ny);
            niv.hint = null;
            var tekst = "Parret " + ionT(ny.salt.kat) + " og " + ionT(ny.salt.an) + " er " + (ny.kode === "T" ? "tungtopløseligt" : "letopløseligt") + ".";
            if (niv.s.fundne.length === 2) { begge(tekst); return; }
            niv.besked = { tekst: "Det ene par er fundet. " + tekst + " Find det andet par.", klasse: "god" };
            niv.vis();
            return;
        }
        niv.blink(k, a);
        if (D.gammeltPar(o, k, a)) niv.saetBesked(gammelt(o, k, a), "skidt");
        else if (o.ioner.indexOf(D.ion(k)) < 0 || o.ioner.indexOf(D.ion(a)) < 0) niv.saetBesked(ikkeHer(o, k, a), "skidt");
    }

    function hintNytPar(niv) {
        var ny = niv.o.nye.filter(function (n) { return niv.s.fundne.indexOf(n) < 0; })[0];
        niv.hint = [{ kat: ny.salt.kat.id, an: ny.salt.an.id }];
        return "Byt partner. " + ionT(ny.salt.kat) + " skal have " + ionT(ny.salt.an) + " som ny partner. Find søjlen med "
            + ionT(ny.salt.kat) + " og rækken med " + ionT(ny.salt.an) + ".";
    }

    /* Tabellens maerker: de fundne par, og bundfaldet, naar det er kendt. */
    function markerFundne(niv) {
        return {
            fundet: (niv.s.fundne || []).map(function (n) {
                return { kat: n.salt.kat.id, an: n.salt.an.id, klasse: niv.s.pKendt && n.kode === "T" ? "faeld" : "fundet" };
            })
        };
    }

    /* ----- Faelles trin: bundfaldet i tabellen (niveau 2 og 3) ------------- */
    var TRIN_BUNDFALD = {
        navn: "Bundfaldet",
        ind: "Sæt ionerne sammen i nye par.",
        spm: "Hvilket af de nye par er tungtopløseligt ifølge fældningstabellen?",
        opslagInd: "Sæt ionerne sammen i nye par.",
        opslagSpm: "Klik på det nye par, der er tungtopløseligt.",
        tabelKlik: function (niv, k, a) {
            var o = niv.o, ny = D.nytPar(o, k, a);
            if (ny && ny.kode === "T") {
                niv.loes(false, "Rigtigt. " + ionT(o.P.kat) + " og " + ionT(o.P.an) + " er T i tabellen og falder ud. "
                    + tilskuerTekst(o) + " er tilskuerioner, som bliver i opløsning.");
                return;
            }
            niv.blink(k, a);
            if (ny) niv.saetBesked(ionT(ny.salt.kat) + " og " + ionT(ny.salt.an) + " danner et letopløseligt salt (L i tabellen), så de bliver i opløsning.", "skidt");
            else if (D.gammeltPar(o, k, a)) niv.saetBesked(gammelt(o, k, a), "skidt");
            else if (o.ioner.indexOf(D.ion(k)) < 0 || o.ioner.indexOf(D.ion(a)) < 0) niv.saetBesked(ikkeHer(o, k, a), "skidt");
        },
        hint: function (niv) {
            var o = niv.o;
            niv.hint = o.nye.map(function (n) { return { kat: n.salt.kat.id, an: n.salt.an.id }; });
            return "Ionerne bytter partner. De nye par er " + nyePar(o) + ". Find begge i tabellen.";
        },
        vis: function (niv) {
            var o = niv.o;
            niv.loes(true, "Svaret: " + ionT(o.P.kat) + " og " + ionT(o.P.an) + " er T i tabellen og falder ud. "
                + tilskuerTekst(o) + " er tilskuerioner.");
        },
        efter: function (niv) {
            niv.s.pKendt = true;
            niv.baeger.bland([niv.o.P]);
        }
    };

    /* Tabellens maerker paa niveau 2 og 3: bundfaldet, naar det er fundet. */
    function markerBundfald(niv) {
        var o = niv.o;
        return { fundet: niv.s.pKendt ? [{ kat: o.P.kat.id, an: o.P.an.id, klasse: "faeld" }] : [] };
    }

    /* Hoejre side af pilen paa niveau 2 og 3. */
    function produktFelt(niv, skriv) {
        var o = niv.o;
        if (!niv.s.pKendt) return '<span class="pladsholder">?</span>';
        var f = D.bundfald(o.P.kat.id, o.P.an.id).farve;
        var stil = ' style="--bundfald: rgb(' + f.join(", ") + ')"';
        if (niv.s.formelKendt) return '<span class="bundfaldchip kendt"' + stil + ">" + o.P.formel + '<span class="tilst">(s)</span></span>';
        if (skriv && niv.trin === 2) return '<span class="bundfaldchip"' + stil + ">" + niv.felt("P", "stort", "formel") + "</span>";
        return '<span class="bundfaldchip"' + stil + ">bundfald</span>";
    }

    function faerdigtSkema(niv) {
        return '<span class="faerdigt">' + D.ionskema(niv.o.P) + "</span>";
    }

    function forklarLadninger(P) {
        return ionT(P.kat) + " har ladningen " + NK.ladningstekst(P.kat.q) + ", og " + ionT(P.an) + " har ladningen "
            + NK.ladningstekst(P.an.q) + ". Tag så mange af hver, at plus og minus går lige op.";
    }

    var HINT_IONER = "Den positive ion står først i formlen, den negative sidst. Ionerne står med deres ladning i kanten af fældningstabellen.";

    function ionerVist(o) {
        return "Svaret: " + o.A.formel + " består af " + ionT(o.A.kat) + " og " + ionT(o.A.an) + ", og "
            + o.B.formel + " består af " + ionT(o.B.kat) + " og " + ionT(o.B.an) + ".";
    }

    var LADNINGSKNAPPER = '<div class="vaerktoej"><span class="vt-etiket">Ladning</span>'
        + [[1, "+"], [-1, "−"], [2, "2+"], [-2, "2−"], [3, "3+"], [-3, "3−"]].map(function (x) {
            return '<button class="lknap" type="button" data-q="' + x[0] + '" title="Sæt ladningen ' + x[1] + ' på feltet">' + x[1] + "</button>";
        }).join("") + '<span class="vt-note">Tal efter et symbol bliver sænket af sig selv.</span></div>';

    var SKRIVNOTE = '<div class="vaerktoej"><span class="vt-note">Tal og parenteser sættes af sig selv: ca3po42 bliver Ca₃(PO₄)₂.</span></div>';

    /* =====================================================================
       LET: BRUG TABELLEN
       ===================================================================== */
    function resultat(o, vist) {
        var start = vist ? "Svaret: " : "Rigtigt. ";
        if (o.udfald === "ingen") return start + "Begge nye par er letopløselige, så alle ionerne bliver i opløsning.";
        if (o.udfald === "begge") {
            return start + "Både " + o.faeld[0].formel + " og " + o.faeld[1].formel + " er tungtopløselige og falder ud.";
        }
        var b = D.bundfald(o.P.kat.id, o.P.an.id);
        return start + o.P.formel + " er tungtopløseligt og falder ud som et " + b.ord + " bundfald. "
            + o.bliver[0].formel + " er letopløseligt, så dets ioner bliver i opløsning.";
    }

    function rigtigtUdfald(o) {
        if (o.udfald !== "en") return o.udfald;
        return o.nye[0].kode === "T" ? "0" : "1";
    }

    var NIV_TABEL = {
        id: "tabel",
        ionerSynlige: true,
        vaelgPar: vaelgBlandet,
        ionOmraade: function (niv, S) { return niv.ionChips(S); },
        produkt: function (niv) {
            var o = niv.o, fundne = niv.s.fundne || [];
            if (niv.s.pKendt) {
                if (!o.faeld.length) return '<span class="pladsholder lille">intet bundfald</span>';
                return o.faeld.map(function (S) {
                    var f = D.bundfald(S.kat.id, S.an.id).farve;
                    return '<span class="bundfaldchip kendt" style="--bundfald: rgb(' + f.join(", ") + ')">' + S.formel + '<span class="tilst">(s)</span></span>';
                }).join('<span class="op">+</span>');
            }
            return o.nye.map(function (n) {
                if (fundne.indexOf(n) < 0) return '<span class="pladsholder">?</span>';
                return '<span class="nytpar k' + n.kode + '">' + n.salt.formel + '<span class="kode">' + n.kode + "</span></span>";
            }).join('<span class="op">+</span>');
        },
        /* Ionskemaet kommer paa tavlen i trin 4 (Niels 17. dec. 2026) */
        skemaRaekke: function (niv) {
            var o = niv.o;
            if (!niv.s.skemaVist || !o.faeld.length) return "";
            return o.faeld.map(function (S) { return '<span class="faerdigt">' + D.ionskema(S) + "</span>"; }).join("");
        },
        tabelMarker: markerFundne,
        trin: [
            {
                navn: "Ionerne",
                givet: function () { return "givet"; }
            },
            {
                /* To dele: foerst de nye par i tabellen (opslaget), saa hvad
                   der falder ud (svar paa kortet). */
                navn: "Bundfaldet",
                spm: function (niv) {
                    return niv.s.fase === "b" ? "Hvilket af de to nye par på tavlen danner bundfald?"
                        : "Sæt ionerne sammen i nye par, og slå parrene op i fældningstabellen.";
                },
                opslagInd: "Sæt ionerne sammen i nye par.",
                opslagSpm: "Klik på de to nye par i fældningstabellen.",
                slaaOp: function (niv) { return niv.s.fase === "a"; },
                start: function (niv) { niv.s.fundne = []; niv.s.fase = "a"; },
                tabelKlik: function (niv, k, a) {
                    if (niv.s.fase !== "a") return;
                    klikNytPar(niv, k, a, function (tekst) {
                        niv.s.fase = "b";
                        niv.hjaelp = 0;
                        niv.besked = { tekst: "Begge nye par er fundet. " + tekst, klasse: "god" };
                        niv.vis();
                    });
                },
                muligheder: function (niv) {
                    if (niv.s.fase !== "b") return null;
                    var o = niv.o, r = ["0", "1", "begge", "ingen"].indexOf(rigtigtUdfald(o));
                    return ["Kun " + o.nye[0].salt.formel, "Kun " + o.nye[1].salt.formel, "Begge falder ud", "Intet bundfald"]
                        .map(function (t, i) { return { tekst: t, rigtig: i === r }; });
                },
                bedoem: function (niv, i) {
                    var o = niv.o, v = ["0", "1", "begge", "ingen"][i], rigtig = rigtigtUdfald(o);
                    if (v === rigtig) { niv.loes(false, resultat(o, false)); return; }
                    niv.s.forkerte[i] = true;
                    var tekst;
                    if (v === "0" || v === "1") {
                        var n = o.nye[+v];
                        tekst = n.kode === "L"
                            ? n.salt.formel + " er L i tabellen. Det er letopløseligt og bliver i opløsning."
                            : n.salt.formel + " falder ganske rigtigt ud. Se også på det andet par.";
                    } else if (v === "ingen") {
                        tekst = "Se efter T ved de to nye par på tavlen. T betyder tungtopløseligt.";
                    } else {
                        tekst = o.udfald === "ingen" ? "Begge nye par er L i tabellen." : "Kun det ene af de nye par er T i tabellen.";
                    }
                    niv.besked = { tekst: tekst, klasse: "skidt" };
                    niv.vis();
                },
                hint: function (niv) {
                    var o = niv.o;
                    if (niv.s.fase === "b") {
                        niv.hint = o.nye.map(function (n) { return { kat: n.salt.kat.id, an: n.salt.an.id }; });
                        return "T betyder tungtopløseligt. Et par med T falder ud som bundfald, et par med L bliver i opløsning.";
                    }
                    return hintNytPar(niv);
                },
                vis: function (niv) {
                    if (niv.s.fase === "b") { niv.loes(true, resultat(niv.o, true)); return; }
                    /* Foerste del vises. Saa mangler eleven stadig at sige, hvad der falder ud. */
                    niv.s.fundne = niv.o.nye.slice();
                    niv.s.fase = "b";
                    niv.delVist = true;
                    niv.hjaelp = 0;
                    niv.hint = null;
                    niv.besked = { tekst: "Svaret: De nye par er " + nyePar(niv.o) + ".", klasse: "gul" };
                    niv.vis();
                },
                efter: function (niv) {
                    niv.s.pKendt = true;
                    niv.baeger.bland(niv.o.faeld);
                }
            },
            /* Trin 3 og 4 vises paa hvert sit kort med Naeste trin, saa
               fanen ogsaa naar trin 3 og 4 (Niels 17. dec. 2026: den "blev
               ved med at sidde fast i 2 - bundfaldet"). Uden bundfald er
               de givet, og opgaven slutter efter trin 2. */
            {
                navn: "Formlen",
                givet: function (niv) { return niv.faerdig && niv.o.udfald === "ingen" ? "intet bundfald" : "vises"; },
                spm: function (niv) {
                    var f = niv.o.faeld;
                    return f.length === 2 ? "Bundfaldene har formlerne " + f[0].formel + " og " + f[1].formel + "."
                        : "Bundfaldet har formlen " + f[0].formel + ".";
                },
                vises: function (niv) {
                    var f = niv.o.faeld;
                    if (!f.length) return "";
                    if (f.length === 1) {
                        var P = f[0];
                        return ionT(P.kat) + " har ladningen " + NK.ladningstekst(P.kat.q) + ", og " + ionT(P.an) + " har ladningen "
                            + NK.ladningstekst(P.an.q) + ". Ladningerne går lige op: " + D.hvorforFormel(P);
                    }
                    return "Ladningerne går lige op i begge. " + f.map(function (P) { return P.formel + ": " + D.hvorforFormel(P); }).join(" ");
                },
                efter: function (niv) {
                    var f = niv.o.faeld;
                    if (f.length) niv.baeger.navngiv(f.map(function (P) { return P.formel + "(s)"; }).join(" og "));
                }
            },
            {
                navn: "Ionskemaet",
                givet: function (niv) { return niv.faerdig && niv.o.udfald === "ingen" ? "ingen reaktion" : "vises"; },
                spm: function (niv) {
                    return niv.o.faeld.length === 2 ? "Der er et ionskema for hvert bundfald."
                        : "Ionskemaet viser kun de ioner, der danner bundfaldet.";
                },
                vises: function (niv) {
                    var o = niv.o;
                    if (!o.faeld.length) return "";
                    if (!o.tilskuere.length) return "Alle fire ioner falder ud, så der er ingen tilskuerioner.";
                    return "Tilskuerionerne " + tilskuerTekst(o) + " står ikke i ionskemaet.";
                },
                efter: function (niv) { niv.s.skemaVist = true; }
            }
        ]
    };

    /* =====================================================================
       MIDDEL: VÆLG
       ===================================================================== */
    var NIV_VAELG = {
        id: "vaelg",
        vaelgPar: vaelgEt,
        ionOmraade: function (niv, S) {
            if (niv.s.ionerKendt) return niv.ionChips(S);
            var fundne = niv.s.fundneIoner || {};
            return [S.kat, S.an].map(function (ion) {
                return fundne[ion.id] ? NK.ionChip(ion, "ny") : '<span class="pladsholder ion">?</span>';
            }).join("");
        },
        produkt: function (niv) { return produktFelt(niv, false); },
        /* Niels 10. dec. 2026: naar bundfaldets ioner er valgt, skal man
           herfra kun se ionskemaet. Raekken med saltene forsvinder, og
           ionskemaet bygges op: ionerne og bundfaldet, saa formlen, saa
           tallene og tilstandssymbolerne. */
        kunSkema: function (niv) { return !!niv.s.pKendt; },
        skemaRaekke: function (niv) {
            if (niv.s.skemaFaerdigt) return faerdigtSkema(niv);
            if (!niv.s.pKendt) return "";
            var P = niv.o.P, s = niv.s;
            if (niv.trin !== 3 || niv.faerdig) {
                return '<span class="led"><span class="ledformel">' + ionT(P.kat) + '</span></span><span class="op">+</span>'
                    + '<span class="led"><span class="ledformel">' + ionT(P.an) + '</span></span><span class="op pil">→</span>'
                    + produktFelt(niv, false);
            }
            function led(i, tekst) {
                var fk = s.fejlKoef && s.fejlKoef[i], ft = s.fejlTilst && s.fejlTilst[i];
                return '<span class="led"><span class="koef' + (fk ? " fejl" : "") + '">'
                    + '<button type="button" data-koef="' + i + '" data-d="1" aria-label="Et mere">+</button>'
                    + '<b class="' + (s.k[i] === 1 ? "en" : "") + '">' + s.k[i] + "</b>"
                    + '<button type="button" data-koef="' + i + '" data-d="-1" aria-label="Et mindre">−</button></span>'
                    + '<span class="ledformel">' + tekst + "</span>"
                    + '<button type="button" class="tilstknap' + (s.t[i] ? "" : " tom") + (ft ? " fejl" : "") + '" data-tilst="' + i + '">('
                    + (s.t[i] || "?") + ")</button></span>";
            }
            return led(0, ionT(P.kat)) + '<span class="op">+</span>' + led(1, ionT(P.an)) + '<span class="op pil">→</span>' + led(2, P.formel);
        },
        tabelMarker: markerBundfald,
        trin: [
            {
                navn: "Ionerne",
                spm: "Hvilke fire ioner er der i de to opløsninger, før de blandes?",
                flere: true,
                start: function (niv) {
                    var o = niv.o;
                    niv.s.fundneIoner = {};
                    niv.s.chips = NK.bland(o.ioner.map(function (i) { return { ion: i, tekst: ionT(i) }; })
                        .concat(D.ionAtrapper(o)));
                },
                muligheder: function (niv) {
                    return niv.s.chips.map(function (c) {
                        return { tekst: c.tekst, rigtig: !!c.ion, fundet: !!(c.ion && niv.s.fundneIoner[c.ion.id]) };
                    });
                },
                /* Er der et forkert valg med, godkendes intet: de forkerte bliver
                   roede med forklaring, og de rigtige bliver staaende som valgt.
                   Ellers godkendes de valgte, og et salts ioner dukker op i dets
                   glas, naar begge er fundet. */
                bedoem: function (niv, valgte) {
                    var o = niv.o, chips = niv.s.chips;
                    var forkerte = valgte.filter(function (i) { return !chips[i].ion; });
                    if (forkerte.length) {
                        forkerte.forEach(function (i) { niv.s.forkerte[i] = true; });
                        niv.s.valgt = valgte.filter(function (i) { return chips[i].ion; });
                        var c = chips[forkerte[0]];
                        niv.besked = { tekst: c.tekst + ": " + c.forklaring
                            + (forkerte.length > 1 ? " De andre røde svar passer heller ikke." : ""), klasse: "skidt" };
                        niv.vis();
                        return;
                    }
                    valgte.forEach(function (i) { niv.s.fundneIoner[chips[i].ion.id] = true; });
                    [["A", o.A], ["B", o.B]].forEach(function (x) {
                        if (niv.s.fundneIoner[x[1].kat.id] && niv.s.fundneIoner[x[1].an.id]) niv.baeger.visIoner(x[0]);
                    });
                    var mangler = 4 - Object.keys(niv.s.fundneIoner).length;
                    if (!mangler) { niv.loes(false, "Rigtigt. Ionerne bevæger sig frit rundt mellem vandmolekylerne."); return; }
                    niv.besked = { tekst: "Rigtigt indtil videre. Der mangler " + (mangler === 1 ? "én ion" : ["", "", "to", "tre"][mangler] + " ioner") + ".", klasse: "god" };
                    niv.vis();
                },
                hint: function () { return HINT_IONER; },
                vis: function (niv) {
                    niv.o.ioner.forEach(function (i) { niv.s.fundneIoner[i.id] = true; });
                    niv.loes(true, ionerVist(niv.o));
                },
                efter: function (niv) { niv.s.ionerKendt = true; niv.baeger.visIoner(); }
            },
            TRIN_BUNDFALD,
            {
                navn: "Formlen",
                spm: "Hvad er formlen for bundfaldet?",
                start: function (niv) {
                    var P = niv.o.P;
                    niv.s.formelValg = NK.bland([{ tekst: P.formel, rigtig: true }].concat(D.formelVarianter(P).slice(0, 3)));
                },
                muligheder: function (niv) {
                    return niv.s.formelValg.map(function (v) { return { tekst: v.tekst, rigtig: !!v.rigtig }; });
                },
                bedoem: function (niv, i) {
                    var v = niv.s.formelValg[i], P = niv.o.P;
                    if (v.rigtig) { niv.loes(false, "Rigtigt. " + D.hvorforFormel(P)); return; }
                    niv.s.forkerte[i] = true;
                    niv.besked = { tekst: v.tekst + ": " + v.forklaring, klasse: "skidt" };
                    niv.vis();
                },
                hint: function (niv) { return forklarLadninger(niv.o.P); },
                vis: function (niv) { niv.loes(true, "Svaret er " + niv.o.P.formel + ". " + D.hvorforFormel(niv.o.P)); },
                efter: function (niv) { niv.s.formelKendt = true; niv.baeger.navngiv(niv.o.P.formel + "(s)"); }
            },
            {
                navn: "Ionskemaet",
                spm: "Afstem ionskemaet med + og −, og klik på (?) for at vælge tilstandssymbolerne.",
                start: function (niv) { niv.s.k = [1, 1, 1]; niv.s.t = ["", "", ""]; },
                tavleKlik: function (niv, b) {
                    var s = niv.s;
                    if (b.hasAttribute("data-koef")) {
                        var i = +b.getAttribute("data-koef");
                        s.k[i] = NK.klamp(s.k[i] + (+b.getAttribute("data-d")), 1, 9);
                        if (s.fejlKoef) s.fejlKoef = null;
                    } else if (b.hasAttribute("data-tilst")) {
                        var j = +b.getAttribute("data-tilst");
                        s.t[j] = s.t[j] === "aq" ? "s" : "aq";
                        if (s.fejlTilst) s.fejlTilst[j] = false;
                    } else return;
                    niv.vis();
                },
                tjek: function (niv) {
                    var s = niv.s, P = niv.o.P;
                    var a = F.vurderAfstemning(P, s.k[0], s.k[1], s.k[2], s.t);
                    if (a.ok) { niv.loes(false, "Rigtigt. Ionskemaet viser kun de ioner, der danner bundfaldet."); return; }
                    s.fejlKoef = a.koef ? { 0: s.k[0] !== s.k[2] * P.p, 1: s.k[1] !== s.k[2] * P.n, 2: s.k[2] > 1 } : null;
                    s.fejlTilst = {};
                    (a.tilst || []).forEach(function (i) { s.fejlTilst[i] = true; });
                    niv.besked = { tekst: a.tekst, klasse: "skidt" };
                    niv.vis();
                },
                hint: function () {
                    return "Der skal være lige mange af hver ion på begge sider af pilen. Bundfaldet er et fast stof, og ionerne er opløst i vand.";
                },
                vis: function (niv) {
                    var P = niv.o.P;
                    niv.s.k = [P.p, P.n, 1];
                    niv.s.t = ["aq", "aq", "s"];
                    niv.loes(true, "Svaret: " + D.ionskema(P));
                },
                efter: function (niv) { niv.s.skemaFaerdigt = true; }
            }
        ]
    };

    /* =====================================================================
       REAKTIONSSKEMAET (fane 3, id "skriv"): SKRIV SELV
       Niels 10. dec. 2026: fane 3 springer ionskemaet over og foelger
       bogens fire trin til hele reaktionsskemaet. Eleven skriver ionerne,
       klikker de to nye par op i tabellen, skriver formlen for begge
       salte og afstemmer hele skemaet med koefficienter.
       ===================================================================== */
    function parResultat(o, vist) {
        var L = o.bliver[0];
        return (vist ? "Svaret: " : "Rigtigt. ") + ionT(o.P.kat) + " og " + ionT(o.P.an) + " er T i tabellen og falder ud som bundfald. "
            + ionT(L.kat) + " og " + ionT(L.an) + " er L, så de bliver i opløsning.";
    }

    /* Hoejre side af pilen paa fane 3: de to nye par, saa deres formler. */
    function nyeSalte(niv) {
        var o = niv.o, s = niv.s, fundne = s.fundne || [];
        return o.nye.map(function (n, i) {
            if (s.formelKendt) {
                if (n.kode === "T") {
                    var f = D.bundfald(n.salt.kat.id, n.salt.an.id).farve;
                    return '<span class="bundfaldchip kendt" style="--bundfald: rgb(' + f.join(", ") + ')">' + n.salt.formel + '<span class="tilst">(s)</span></span>';
                }
                return '<span class="nytpar kL kendt">' + n.salt.formel + '<span class="tilst">(aq)</span></span>';
            }
            if (fundne.indexOf(n) < 0) return '<span class="pladsholder">?</span>';
            var top = '<span class="parioner">' + NK.ionChip(n.salt.kat) + NK.ionChip(n.salt.an) + '<span class="kode">' + n.kode + "</span></span>";
            if (niv.trin === 2) return '<span class="nytpar par skriv k' + n.kode + '">' + top + niv.felt("S" + i, "stort", "formel") + "</span>";
            return '<span class="nytpar par k' + n.kode + '">' + top + "</span>";
        }).join('<span class="op">+</span>');
    }

    var NIV_SKRIV = {
        id: "skriv",
        vaelgPar: vaelgEt,
        ionOmraade: function (niv, S, sid) {
            if (niv.s.ionerKendt) return niv.ionChips(S);
            return niv.felt(sid + "0", "", "ion") + niv.felt(sid + "1", "", "ion");
        },
        produkt: nyeSalte,
        kunSkema: function (niv) { return niv.trin === 3; },
        skemaRaekke: function (niv) {
            if (niv.trin !== 3) return "";
            var o = niv.o, s = niv.s;
            if (s.skemaFaerdigt) return '<span class="faerdigt">' + D.reaktionsskema(o) + "</span>";
            function led(i, formel) {
                var t = s.felt["t" + i] || "";
                var valg = ["", "aq", "s", "l", "g"].map(function (v) {
                    return '<option value="' + v + '"' + (t === v ? " selected" : "") + ">(" + (v || " ") + ")</option>";
                }).join("");
                return '<span class="led">'
                    + '<input type="text" class="koeffelt' + (s.fejl["k" + i] ? " fejl" : "") + '" data-felt="k' + i + '" value="'
                    + NK.html(s.felt["k" + i] || "") + '" inputmode="numeric" maxlength="2" aria-label="Koefficient" autocomplete="off">'
                    + '<span class="ledformel">' + formel + "</span>"
                    + '<select class="tilstvalg' + (s.fejl["t" + i] ? " fejl" : "") + '" data-felt="t' + i + '" aria-label="Tilstandssymbol">' + valg + "</select></span>";
            }
            return led(0, o.A.formel) + '<span class="op">+</span>' + led(1, o.B.formel) + '<span class="op pil">→</span>'
                + led(2, o.nye[0].salt.formel) + '<span class="op">+</span>' + led(3, o.nye[1].salt.formel);
        },
        tabelMarker: markerFundne,
        trin: [
            {
                navn: "Ionerne",
                spm: "Skriv ionerne i de to opløsninger på tavlen.",
                vaerktoej: function () { return LADNINGSKNAPPER; },
                tjek: function (niv) {
                    var o = niv.o, s = niv.s, foerste = null;
                    s.fejl = {};
                    [["A", o.A, o.B], ["B", o.B, o.A]].forEach(function (x) {
                        var sid = x[0], S = x[1], T = x[2], brugt = [];
                        [0, 1].forEach(function (i) { if (s.ok[sid + i]) brugt.push(D.ion(s.ok[sid + i])); });
                        [0, 1].forEach(function (i) {
                            var key = sid + i;
                            if (s.ok[key]) return;
                            var v = F.vurderIon(s.felt[key], { o: o, salt: S, forventet: [S.kat, S.an], brugt: brugt, andre: [T.kat, T.an] });
                            if (v.ok) { s.ok[key] = v.ion.id; brugt.push(v.ion); }
                            else {
                                s.fejl[key] = true;
                                if (!foerste) foerste = { key: key, tekst: s.felt[key] ? v.tekst : "Skriv begge ioner i " + S.formel + "." };
                            }
                        });
                    });
                    ["A", "B"].forEach(function (sid) { if (s.ok[sid + "0"] && s.ok[sid + "1"]) niv.baeger.visIoner(sid); });
                    if (!foerste) { niv.loes(false, "Rigtigt. Ionerne bevæger sig frit rundt mellem vandmolekylerne."); return; }
                    niv.besked = { tekst: foerste.tekst, klasse: "skidt" };
                    niv.fokusFelt = foerste.key;
                    niv.vis();
                },
                hint: function () { return HINT_IONER + " Skriv fx Fe3+ for Fe³⁺, eller brug ladningsknapperne."; },
                vis: function (niv) {
                    var o = niv.o;
                    [["A", o.A], ["B", o.B]].forEach(function (x) {
                        niv.s.felt[x[0] + "0"] = ionT(x[1].kat);
                        niv.s.felt[x[0] + "1"] = ionT(x[1].an);
                    });
                    niv.loes(true, ionerVist(o));
                },
                efter: function (niv) { niv.s.ionerKendt = true; niv.baeger.visIoner(); }
            },
            {
                /* Som paa fane 1: de to nye par i tabellen. Parrene kommer ind
                   efter pilen med deres ioner og L eller T. */
                navn: "Bundfaldet",
                spm: "Sæt ionerne sammen i nye par, og slå parrene op i fældningstabellen.",
                opslagInd: "Sæt ionerne sammen i nye par.",
                opslagSpm: "Klik på de to nye par i fældningstabellen.",
                start: function (niv) { niv.s.fundne = []; },
                tabelKlik: function (niv, k, a) {
                    klikNytPar(niv, k, a, function () { niv.loes(false, parResultat(niv.o, false)); });
                },
                hint: hintNytPar,
                vis: function (niv) {
                    niv.s.fundne = niv.o.nye.slice();
                    niv.loes(true, parResultat(niv.o, true));
                },
                efter: function (niv) {
                    niv.s.pKendt = true;
                    niv.baeger.bland([niv.o.P]);
                }
            },
            {
                navn: "Formlerne",
                spm: "Skriv formlen for det salt, som hvert ionpar danner.",
                vaerktoej: function () { return SKRIVNOTE; },
                tjek: function (niv) {
                    var o = niv.o, s = niv.s, foerste = null;
                    s.fejl = {};
                    o.nye.forEach(function (n, i) {
                        var key = "S" + i;
                        if (s.ok[key]) return;
                        var v = F.vurderSalt(s.felt[key], n.salt, { o: o, andet: o.nye[1 - i].salt });
                        if (v.ok) s.ok[key] = true;
                        else {
                            s.fejl[key] = true;
                            if (!foerste) foerste = { key: key, tekst: v.tekst };
                        }
                    });
                    if (!foerste) {
                        niv.loes(false, "Rigtigt. Ladningerne går lige op i både " + o.nye[0].salt.formel + " og " + o.nye[1].salt.formel + ".");
                        return;
                    }
                    niv.besked = { tekst: foerste.tekst, klasse: "skidt" };
                    niv.fokusFelt = foerste.key;
                    niv.vis();
                },
                hint: function (niv) {
                    var n = niv.o.nye.filter(function (x, i) { return !niv.s.ok["S" + i]; })[0] || niv.o.nye[0];
                    return forklarLadninger(n.salt);
                },
                vis: function (niv) {
                    var o = niv.o;
                    o.nye.forEach(function (n, i) { niv.s.felt["S" + i] = n.salt.formel; niv.s.ok["S" + i] = true; });
                    niv.loes(true, "Svaret er " + o.nye[0].salt.formel + " og " + o.nye[1].salt.formel + ".");
                },
                efter: function (niv) {
                    niv.s.formelKendt = true;
                    niv.baeger.navngiv(niv.o.P.formel + "(s)");
                }
            },
            {
                navn: "Reaktionsskemaet",
                spm: "Afstem reaktionsskemaet med koefficienter, og vælg tilstandssymbolerne.",
                tjek: function (niv) {
                    var s = niv.s, i = [0, 1, 2, 3];
                    var v = F.vurderReaktionsskema(niv.o, i.map(function (j) { return s.felt["k" + j]; }),
                        i.map(function (j) { return s.felt["t" + j] || ""; }));
                    if (v.ok) { niv.loes(false, "Rigtigt. Der er lige mange af hver ion på begge sider af pilen."); return; }
                    s.fejl = {};
                    v.felter.forEach(function (f) { s.fejl[f] = true; });
                    niv.besked = { tekst: v.tekst, klasse: "skidt" };
                    niv.vis();
                },
                hint: function (niv) {
                    return "Der skal være lige mange af hver ion på begge sider af pilen. Begynd med ionerne i bundfaldet, "
                        + niv.o.P.formel + ". Et tomt felt betyder 1.";
                },
                vis: function (niv) {
                    var o = niv.o, s = niv.s, f = D.fuldtSkema(o.A, o.B);
                    [f.cA, f.cB, f.c0, f.c1].forEach(function (c, j) { s.felt["k" + j] = c > 1 ? String(c) : ""; });
                    ["aq", "aq", o.nye[0].kode === "T" ? "s" : "aq", o.nye[1].kode === "T" ? "s" : "aq"]
                        .forEach(function (t, j) { s.felt["t" + j] = t; });
                    niv.loes(true, "Svaret: " + D.reaktionsskema(o));
                },
                efter: function (niv) { niv.s.skemaFaerdigt = true; }
            }
        ]
    };

    NK.NIVEAUER = { tabel: NIV_TABEL, vaelg: NIV_VAELG, skriv: NIV_SKRIV };
}());
