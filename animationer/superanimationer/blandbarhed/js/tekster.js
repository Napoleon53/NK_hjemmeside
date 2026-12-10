/* =====================================================================
   tekster.js - opgaverne, quizzen og Kemichaels replikker

   Alt, eleven laeser, staar her. De forkerte svar i opgaver og quiz er
   de fejl, elever faktisk laver, og hvert af dem har sin egen
   forklaring (fejl), der passer til fejlen.
   ===================================================================== */
(function () {
    "use strict";

    var D = window.NK.Data;

    /* ----- Kemichael -----------------------------------------------------
       Praesentationen er taget ud ved den lette gennemgang 10. dec. 2026
       (REGELSAET R25). Han kommer kun forbi med én replik ved
       paaskeaegget, naar en stor oliedraabe svaever midt i blandingen. */
    D.REPLIK = {
        /* En stor oliedraabe haenger midt i blandingen, fordi taethederne
           naesten er ens (paaskeaegget). Hele saetninger (brugerens regel
           4. nov. 2026), og den toerre tone maa blive. */
        svaever: [
            "Oliedråben svæver midt i blandingen. Det er der ikke mange, der får til at lykkes.",
            "Olien har ingen hast. Den kan ikke bestemme sig for, om den skal op eller ned.",
            "Det er næsten en svævende oliekugle. Ingen i kantinen vil tro på det."
        ]
    };

    /* ----- Opgaverne ------------------------------------------------------
       ind       den korte indledning (hvad der er i bassinet, og hvad der sker)
       spm       spoergsmaalet eller handlingen; staar halvfedt og stort paa
                 sin egen linje (REGELSAET R6) og naevner selv stofferne
       start     det, bassinet fyldes med, foer opgaven: [stof, portioner]
                 og om det er rystet sammen (blandet)
       valg      svarmulighederne; rigtig markerer det rigtige, og fejl er
                 forklaringen til netop den fejl
       handling  det, der sker i bassinet, naar eleven har valgt
       byg       opgaven loeses i bassinet i stedet for med et valg
       Ordene er bogens (afsnit 3.4): polaer og upolaer, blandes, densitet,
       tommelfingerreglen for polaritet. Bogen bruger ikke hydrogenbinding
       og emulsion, saa det goer animationen heller ikke (10. dec. 2026). */
    D.OPGAVER = [
        {
            id: "olieIVand",
            start: { fyld: [["vand", 3]] },
            ind: "Der er vand i bassinet. Du hælder olie i.",
            spm: "Hvad ser du i glasset, når olien og vandet er faldet til ro?",
            valg: [
                { tekst: "Ét lag", fejl: "Vand er polært, og olie er upolær. Vandmolekylerne holder sig til hinanden og skubber olien ud." },
                { tekst: "To lag med olien øverst", rigtig: true },
                { tekst: "To lag med olien nederst", fejl: "Olien er tyktflydende, men den har en lavere densitet end vand, nemlig 0,92 mod 1,00 g/mL." }
            ],
            handling: { haeld: "olie" },
            hint: "Vand er polært, og olie er upolær. Sammenlign derefter densiteterne.",
            svar: "Vand er polært og olie upolær, så de blandes ikke. Olien har den laveste densitet og lægger sig øverst."
        },
        {
            id: "ethanolIVand",
            start: { fyld: [["vand", 3]] },
            ind: "Du hælder ethanol i vandet. Ethanol har en lavere densitet end vand.",
            spm: "Hvad ser du i glasset, når ethanolen og vandet er faldet til ro?",
            valg: [
                { tekst: "Ét lag", rigtig: true },
                { tekst: "To lag med ethanol øverst", fejl: "Ethanol og vand er begge polære, så de blandes. Densiteten afgør kun, hvilket lag der ligger øverst, når der er to lag." },
                { tekst: "Uklart som rystet olie og vand", fejl: "En blanding bliver kun uklar, når to væsker ikke kan blandes. Ethanol og vand er begge polære." }
            ],
            handling: { haeld: "ethanol" },
            hint: "Ethanol har 2 carbonatomer og én OH-gruppe. Brug tommelfingerreglen for polaritet.",
            svar: "Der skal 4 carbonatomer til at ophæve virkningen af én polær gruppe, og ethanol har kun 2. Ethanol er derfor polær ligesom vand, og polære stoffer blandes med polære."
        },
        {
            id: "olieIEthanol",
            start: { fyld: [["ethanol", 3]] },
            ind: "Der er ethanol i bassinet. Du hælder olie i.",
            spm: "Hvad ser du i glasset, når olien og ethanolen er faldet til ro?",
            valg: [
                { tekst: "To lag med olien øverst", fejl: "Olie ligger øverst på vand, men ethanol har en lavere densitet end olie, 0,79 mod 0,92 g/mL." },
                { tekst: "To lag med olien nederst", rigtig: true },
                { tekst: "Ét lag", fejl: "Ethanol har kun 2 carbonatomer til sin OH-gruppe. Ethanol er derfor polær og blandes ikke med olie, som er upolær." }
            ],
            handling: { haeld: "olie" },
            hint: "Ethanol har densiteten 0,79 g/mL og olie 0,92 g/mL.",
            svar: "Ethanol er polær og olie upolær, så de blandes ikke. Ethanol har den laveste densitet og lægger sig øverst."
        },
        {
            id: "ryst",
            start: { fyld: [["vand", 3], ["olie", 1]] },
            ind: "Olien ligger på vandet. Du ryster bassinet kraftigt.",
            spm: "Hvad ser du i glasset, efter at olien og vandet er rystet sammen?",
            valg: [
                { tekst: "Uklart først, så to lag igen", rigtig: true },
                { tekst: "Ét lag, fordi væskerne er blandet", fejl: "Rystningen deler olien i små dråber, men olien er stadig upolær. Se dråberne finde sammen." },
                { tekst: "Uklart hele tiden", fejl: "Dråberne finder sammen igen og stiger op. Kun et emulgeringsmiddel som æggeblomme i mayonnaise kan holde blandingen uklar." }
            ],
            handling: { ryst: 1.2 },
            hint: "Ændrer en rystning på, hvilke molekyler der er polære?",
            svar: "Rystningen deler olien i små dråber, så blandingen bliver uklar. Olien er stadig upolær, så dråberne finder sammen og stiger op igen."
        },
        {
            id: "olieNed",
            start: { fyld: [["vand", 2], ["olie", 1]] },
            ind: "Olien ligger øverst på vandet.",
            spm: "Få olien til at ligge nederst uden at tømme bassinet.",
            byg: "olieNederst",
            hint: "Hæld et stof i, der giver vandlaget en lavere densitet end olien. Ryst bagefter.",
            svar: "Ethanol blander sig med vandet og giver blandingen en lavere densitet. Når blandingens densitet er under 0,92 g/mL, synker olien. Der skal være lidt mere ethanol end vand.",
            visSvar: { haeld: ["ethanol", "ethanol", "ethanol"], ryst: 1.2 }
        },
        {
            id: "varm",
            start: { fyld: [["vand", 2], ["ethanol", 2]], blandet: true },
            ind: "Vand og ethanol er blandet til ét lag.",
            spm: "Hvad sker der, når blandingen af vand og ethanol varmes op til 90 °C?",
            valg: [
                { tekst: "Der fordamper mest ethanol", rigtig: true },
                { tekst: "Der fordamper mest vand", fejl: "Ethanol har det laveste kogepunkt og fordamper lettest. Se, hvilke molekyler der stiger op." },
                { tekst: "Blandingen koger først ved 100 °C", fejl: "Ethanol koger ved 78 °C. Blandingen koger allerede ved ca. 83 °C, for ethanol fordamper let." }
            ],
            handling: { T: 90 },
            hint: "Kogepunkterne står ved temperaturskyderen.",
            svar: "Ethanol koger ved 78 °C og vand ved 100 °C. Ved 90 °C koger blandingen, og dampen er mest ethanol med lidt vand."
        }
    ];

    /* ----- Quizzen ----------------------------------------------------- */
    D.QUIZ = [
        {
            spm: "Hvad afgør, om to væsker kan blandes?",
            svar: [
                { tekst: "Om molekylerne er polære eller upolære", rigtig: true },
                { tekst: "Hvor tunge væskerne er", fejl: "Densiteten afgør kun, hvilket lag der ligger øverst, når der er to lag." },
                { tekst: "Hvor tyktflydende væskerne er", fejl: "Olie er tyktflydende, men det er ikke derfor, den ikke blandes med vand." },
                { tekst: "Om væskerne har samme farve", fejl: "Farven siger intet om molekylerne. Vand og ethanol er begge farveløse." }
            ],
            forklaring: "Polære væsker blandes med polære, og upolære med upolære."
        },
        {
            spm: "Olie hældes i vand. Hvorfor ligger olien øverst?",
            svar: [
                { tekst: "Olien har en lavere densitet end vand", rigtig: true },
                { tekst: "Olien er polær", fejl: "Olie er upolær. Hvilket lag der ligger øverst, afgør densiteten." },
                { tekst: "Olien opløses i vandet", fejl: "Så var der kun ét lag. Olie er upolær og opløses ikke i vand." }
            ],
            forklaring: "Olie har densiteten 0,92 g/mL og vand 1,00 g/mL. Laget med den laveste densitet ligger øverst."
        },
        {
            spm: "Hvorfor kan ethanol blandes med vand?",
            svar: [
                { tekst: "Ethanol er polær ligesom vand", rigtig: true },
                { tekst: "Ethanol har samme densitet som vand", fejl: "Ethanol har en lavere densitet end vand, og densiteten afgør ikke, om væsker kan blandes." },
                { tekst: "Ethanol er upolær", fejl: "Ethanol har kun 2 carbonatomer til sin OH-gruppe, så ethanol er polær." }
            ],
            forklaring: "Ethanol har 2 carbonatomer og én OH-gruppe og er derfor polær. Vandmolekylerne tiltrækker andre polære molekyler som ethanol."
        },
        {
            spm: "Ethanol og olie hældes sammen. Hvilket lag ligger øverst?",
            svar: [
                { tekst: "Ethanol", rigtig: true },
                { tekst: "Olien, fordi den altid ligger øverst", fejl: "Olien ligger øverst på vand, men ethanol har en lavere densitet end olie, 0,79 mod 0,92 g/mL." },
                { tekst: "Der bliver ét lag", fejl: "Ethanol er polær og olie upolær. De blandes ikke." }
            ],
            forklaring: "Der bliver to lag, og densiteten afgør rækkefølgen: ethanol 0,79 g/mL, olie 0,92 g/mL."
        },
        {
            spm: "Olie og vand er rystet, så blandingen er uklar. Hvad sker der, når bassinet står stille?",
            svar: [
                { tekst: "Det skiller sig i to lag igen", rigtig: true },
                { tekst: "Det forbliver uklart", fejl: "Dråberne finder sammen og stiger op. Kun et emulgeringsmiddel kan holde dem adskilt." },
                { tekst: "Det bliver til ét klart lag", fejl: "Rystningen ændrer ikke polariteten. Olie og vand bliver aldrig ét lag." }
            ],
            forklaring: "Rystningen deler kun olien i små dråber. Polariteten er den samme, så lagene kommer tilbage."
        }
    ];
}());
