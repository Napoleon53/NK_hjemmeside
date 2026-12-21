/* =====================================================================
   data.js - stofferne og deres strukturformler

   Hvert stof har sin strukturformel tegnet som tekst (mol): bogstaverne
   er atomerne, og tegnene mellem dem er bindingerne. To tegn i hver
   retning er én bindingslaengde.
       -  enkeltbinding vandret        =  dobbeltbinding vandret
       |  enkeltbinding lodret         "  dobbeltbinding lodret
       /  \  enkeltbinding paa skraa
   js/molekyle.js laeser tegningen, finder de polaere grupper og tegner
   formlen, som bogen gor: alle atomer og alle bindinger.

   blandes: det oploesningsmiddel, stoffet blandes med ved stuetemperatur
   i et reagensglas (2 mL eller en spatelspids i 6 mL). Kilderne staar i
   README.md. Stofferne er valgt, saa svaret er entydigt: ingen stoffer
   paa graensen (ethanol, propanol, butanol). Urinstof bruges ikke fra
   den store gennemgang 10. dec. 2026, fordi bogen kun kalder grupper med
   et oxygenatom for polaere grupper (urinstof har NH2).

   rho: massefylde i g/mL (Databogen). Den afgoer, hvilket lag der
   ligger oeverst. tint: farven i glasset [r, g, b, alfa] mod de hvide
   fliser; alle vaeskerne er farveloese og har kun et svagt skaer.
   korn: farven paa krystallerne i et fast stof.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    var KLAR_VAND = [104, 170, 232, 0.34];      /* tonerne er valgt til det moerke rum */
    var KLAR_OLIE = [246, 222, 142, 0.40];
    var KLAR_POLAER = [150, 194, 236, 0.36];

    D.STOFFER = {
        vand: {
            navn: "vand", etiket: "vand", formel: "H2O", sum: "H2O",
            tilstand: "vaeske", rho: 0.998, blandes: "vand", tint: KLAR_VAND, skraa: 1,
            mol: [
                "  O  ",
                " / \\ ",
                "H   H"
            ],
            hvorfor: "Vand er selv et polært molekyle."
        },
        heptan: {
            navn: "heptan", etiket: "heptan", formel: "C7H16", sum: "C7H16",
            tilstand: "vaeske", rho: 0.684, blandes: "heptan", tint: [240, 222, 164, 0.34],
            mol: [
                "  H H H H H H H  ",
                "  | | | | | | |  ",
                "H-C-C-C-C-C-C-C-H",
                "  | | | | | | |  ",
                "  H H H H H H H  "
            ],
            hvorfor: "Kun C og H. Molekylet er upolært."
        },
        glycerol: {
            navn: "glycerol", andet: "propan-1,2,3-triol", etiket: "glycerol", formel: "C3H5(OH)3", sum: "C3H8O3",
            tilstand: "vaeske", rho: 1.261, blandes: "vand", tint: [158, 196, 232, 0.42],
            mol: [
                "  H H H  ",
                "  | | |  ",
                "H-C-C-C-H",
                "  | | |  ",
                "  O O O  ",
                "  | | |  ",
                "  H H H  "
            ],
            hvorfor: "Molekylet har tre OH-grupper og tre carbonatomer, så der er færre end 4 carbonatomer pr. polær gruppe."
        },
        hexanol: {
            navn: "hexan-1-ol", etiket: "hexan-1-ol", formel: "C6H13OH", sum: "C6H14O",
            tilstand: "vaeske", rho: 0.814, blandes: "heptan", tint: KLAR_OLIE,
            mol: [
                "  H H H H H H    ",
                "  | | | | | |    ",
                "H-C-C-C-C-C-C-O-H",
                "  | | | | | |    ",
                "  H H H H H H    "
            ],
            hvorfor: "Molekylet har én OH-gruppe og seks carbonatomer, så der er flere end 4 carbonatomer pr. polær gruppe."
        },
        glucose: {
            navn: "glucose", andet: "druesukker", etiket: "glucose", formel: "C6H12O6", sum: "C6H12O6",
            tilstand: "fast", blandes: "vand", korn: "#f4f6f8",
            mol: [
                "  O H H H H H  ",
                "  \" | | | | |  ",
                "H-C-C-C-C-C-C-H",
                "    | | | | |  ",
                "    O O O O O  ",
                "    | | | | |  ",
                "    H H H H H  "
            ],
            hvorfor: "Molekylet har seks polære grupper og seks carbonatomer, så der er færre end 4 carbonatomer pr. polær gruppe."
        },
        urinstof: {
            navn: "urinstof", andet: "urea", etiket: "urinstof", formel: "CO(NH2)2", sum: "CH4N2O",
            tilstand: "fast", blandes: "vand", korn: "#f7f8fa",
            mol: [
                "    O    ",
                "    \"    ",
                "H-N-C-N-H",
                "  |   |  ",
                "  H   H  "
            ],
            hvorfor: "Molekylet har tre polære grupper og kun ét carbonatom."
        },
        citronsyre: {
            navn: "citronsyre", etiket: "citronsyre", formel: "C6H8O7", sum: "C6H8O7",
            tilstand: "fast", blandes: "vand", korn: "#f2f4f6",
            mol: [
                "        H        ",
                "        |        ",
                "    O H O H O    ",
                "    \" | | | \"    ",
                "H-O-C-C-C-C-C-O-H",
                "      | | |      ",
                "      H C H      ",
                "        \"\\       ",
                "        O O-H    "
            ],
            hvorfor: "Molekylet har tre COOH-grupper, én OH-gruppe og seks carbonatomer, så der er færre end 4 carbonatomer pr. polær gruppe."
        },
        iod: {
            navn: "diiod", etiket: "diiod", formel: "I2", sum: "I2",
            tilstand: "fast", blandes: "heptan", korn: "#3b3046", farveI: { heptan: [138, 42, 150], vand: [176, 122, 48] },
            obs: { vand: "opløses næsten ikke" },
            mol: ["I-I"],
            hvorfor: "Molekylet har to ens atomer, så bindingen er upolær. Der er ingen polære grupper."
        },

        /* ----- Kun paa fane 2 ------------------------------------------- */
        methanol: {
            navn: "methanol", etiket: "methanol", formel: "CH3OH", sum: "CH4O",
            tilstand: "vaeske", rho: 0.792, blandes: "vand", tint: KLAR_POLAER,
            mol: [
                "  H    ",
                "  |    ",
                "H-C-O-H",
                "  |    ",
                "  H    "
            ],
            hvorfor: "Molekylet har én OH-gruppe og kun ét carbonatom."
        },
        methansyre: {
            navn: "methansyre", andet: "myresyre", etiket: "methansyre", formel: "HCOOH", sum: "CH2O2",
            tilstand: "vaeske", rho: 1.22, blandes: "vand", tint: KLAR_POLAER,
            mol: [
                "  O    ",
                "  \"    ",
                "H-C-O-H"
            ],
            hvorfor: "Molekylet har én COOH-gruppe og kun ét carbonatom."
        },
        ethandiol: {
            navn: "ethan-1,2-diol", andet: "glykol", etiket: "ethan-1,2-diol", formel: "C2H4(OH)2", sum: "C2H6O2",
            tilstand: "vaeske", rho: 1.113, blandes: "vand", tint: KLAR_POLAER,
            mol: [
                "  H H  ",
                "  | |  ",
                "H-C-C-H",
                "  | |  ",
                "  O O  ",
                "  | |  ",
                "  H H  "
            ],
            hvorfor: "Molekylet har to OH-grupper og to carbonatomer, så der er færre end 4 carbonatomer pr. polær gruppe."
        },
        pentanol: {
            navn: "pentan-1-ol", etiket: "pentan-1-ol", formel: "C5H11OH", sum: "C5H12O",
            tilstand: "vaeske", rho: 0.815, blandes: "heptan", tint: KLAR_OLIE,
            mol: [
                "  H H H H H    ",
                "  | | | | |    ",
                "H-C-C-C-C-C-O-H",
                "  | | | | |    ",
                "  H H H H H    "
            ],
            hvorfor: "Molekylet har én OH-gruppe og fem carbonatomer, så der er flere end 4 carbonatomer pr. polær gruppe."
        },
        octanol: {
            navn: "octan-1-ol", etiket: "octan-1-ol", formel: "C8H17OH", sum: "C8H18O",
            tilstand: "vaeske", rho: 0.826, blandes: "heptan", tint: KLAR_OLIE,
            mol: [
                "  H H H H H H H H    ",
                "  | | | | | | | |    ",
                "H-C-C-C-C-C-C-C-C-O-H",
                "  | | | | | | | |    ",
                "  H H H H H H H H    "
            ],
            hvorfor: "Molekylet har én OH-gruppe og otte carbonatomer, så der er flere end 4 carbonatomer pr. polær gruppe."
        },
        hexansyre: {
            navn: "hexansyre", etiket: "hexansyre", formel: "C5H11COOH", sum: "C6H12O2",
            tilstand: "vaeske", rho: 0.929, blandes: "heptan", tint: KLAR_OLIE,
            mol: [
                "  H H H H H O    ",
                "  | | | | | \"    ",
                "H-C-C-C-C-C-C-O-H",
                "  | | | | |      ",
                "  H H H H H      "
            ],
            hvorfor: "Molekylet har én COOH-gruppe og seks carbonatomer, så der er flere end 4 carbonatomer pr. polær gruppe."
        },
        hexan: {
            navn: "hexan", etiket: "hexan", formel: "C6H14", sum: "C6H14",
            tilstand: "vaeske", rho: 0.655, blandes: "heptan", tint: [240, 222, 164, 0.34],
            mol: [
                "  H H H H H H  ",
                "  | | | | | |  ",
                "H-C-C-C-C-C-C-H",
                "  | | | | | |  ",
                "  H H H H H H  "
            ],
            hvorfor: "Molekylet har kun C og H og ingen polære grupper, så det er upolært."
        },
        /* Kun paa kortet i udfordringen paa fane 3 (testes ikke) */
        heptandiol: {
            navn: "heptan-1,7-diol", etiket: "heptan-1,7-diol", formel: "C7H14(OH)2", sum: "C7H16O2",
            tilstand: "vaeske", rho: 0.95, blandes: "vand", tint: KLAR_POLAER,
            mol: [
                "    H H H H H H H    ",
                "    | | | | | | |    ",
                "H-O-C-C-C-C-C-C-C-O-H",
                "    | | | | | | |    ",
                "    H H H H H H H    "
            ],
            hvorfor: "Molekylet har to OH-grupper og syv carbonatomer, så der er færre end 4 carbonatomer pr. polær gruppe."
        }
    };

    Object.keys(D.STOFFER).forEach(function (id) { D.STOFFER[id].id = id; });

    D.stof = function (id) { return D.STOFFER[id] || null; };

    /* De tolv stoffer i highscoren paa fane 4: seks polaere og seks upolaere */
    D.SPIL = ["glycerol", "glucose", "citronsyre", "methanol", "methansyre", "ethandiol",
              "hexanol", "pentanol", "octanol", "hexansyre", "iod", "hexan"];

    /* Stofferne, eleven kan vaelge i Fri leg paa fane 1 */
    D.FRI = ["glycerol", "glucose", "citronsyre", "methanol", "methansyre", "ethandiol",
             "hexanol", "pentanol", "octanol", "hexansyre", "iod", "hexan"];

    /* De to glas */
    D.OPL = ["vand", "heptan"];
    D.V_OPL = 6;          /* mL oploesningsmiddel i hvert glas (10. dec. 2026: 6 og 2, saa lagene kan ses) */
    D.V_PORTION = 2;      /* mL i en pipette */
    D.MAKS_PORTIONER = 3;

    D.blandbar = function (stofId, oplId) {
        var s = D.stof(stofId);
        return !!s && s.blandes === oplId;
    };

    /* Polaert eller upolaert, som bogen siger det (Kemibogen 3.4): stoffer,
       der ligner hinanden, blandes. Det, der blandes med vand, er polaert. */
    D.polaer = function (stofId) { return D.blandbar(stofId, "vand"); };
    D.polaritet = function (stofId) { return D.polaer(stofId) ? "polært" : "upolært"; };

    /* Antal polaere grupper og carbonatomer (fra strukturformlen) */
    D.antal = function (stofId) {
        var M = NK.Molekyle, mol = M.laes(D.stof(stofId));
        var g = M.grupper(mol).filter(function (x) { return x.slags !== "H2O"; });
        return { grupper: g.length, C: M.antalC(mol) };
    };
    /* Carbonatomer pr. polaer gruppe (Infinity uden grupper) */
    D.prGruppe = function (stofId) {
        var a = D.antal(stofId);
        return a.grupper ? a.C / a.grupper : Infinity;
    };
    /* "opløses i" for faste stoffer, "blandes med" for vaesker */
    D.verbum = function (stofId) { return D.stof(stofId).tilstand === "fast" ? "opløses i" : "blandes med"; };

    D.stort = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
    D.navn = function (stofId) { return D.stof(stofId).navn; };
    D.Navn = function (stofId) { return D.stort(D.stof(stofId).navn); };

    /* Det, forsoeget viste, som én saetning: "Glycerol blandes med vand,
       men ikke med heptan." Faste stoffer opløses; iod naesten ikke i vand. */
    D.obsSaetning = function (stofId) {
        var s = D.stof(stofId), x = s.blandes, y = x === "vand" ? "heptan" : "vand";
        var ikke = s.obs && s.obs[y] && /næsten/.test(s.obs[y]) ? "næsten ikke" : "ikke";
        if (s.tilstand === "fast") return D.Navn(stofId) + " opløses i " + x + ", men " + ikke + " i " + y + ".";
        return D.Navn(stofId) + " blandes med " + x + ", men " + ikke + " med " + y + ".";
    };

    /* Det, man ser i glasset, naar det har staaet efter rystningen */
    D.iagttagelse = function (stofId, oplId) {
        var s = D.stof(stofId);
        if (s.obs && s.obs[oplId]) return s.obs[oplId];
        var b = D.blandbar(stofId, oplId);
        if (s.tilstand === "fast") return b ? "opløst" : "opløses ikke";
        return b ? "ét lag" : "to lag";
    };

    NK.Data = D;
}());
