/* =====================================================================
   panel/menu_historie.js - indholdet af historiepanelet (samling_alt_historie.html)
   ---------------------------------------------------------------------
   7. dec. 2026: historiepanelet fik samme udseende og kode som kemipanelet
   (panel/panel.js og panel/panel.css). Før stod hvert emne i sin egen
   Historie/samling_*.html med en sidemenu; de filer ligger der stadig, men
   panelet bruger dem kun som "side" (gamle links med ?side=...).

   En ny animation = én linje i det rigtige emne, som i panel/menu.js:
       { emne: '2.3b.6', navn: 'Kort navn', sti: 'Historie/mappe/index.html',
         beskrivelse: 'Én eller to sætninger om, hvad eleven gør.' },
   - emne: koden i links (samling_alt_historie.html?emne=2.3b.1). Må ikke ændres,
     når den først er i brug.
   - sti: fra mappen animationer/. En hel adresse (https://...) kan også bruges.
   ===================================================================== */
window.PANEL_KONFIG = {
    niveauer: ['H'],
    niveaunavn: { H: 'Historie' },
    niveaumaerke: { H: '' },
    side: 'samling_alt_historie.html',
    titel: 'Animationer til historie',
    feedbackForan: 'Historie '
};
window.PANEL_MENU = {
 H: [
  { kode: '1.5', navn: 'Middelalder', side: 'Historie/samling_1.5_middelalder.html',
    beskrivelse: 'Kildeanalyse af feudalkontrakten, quiz om filmen Kingdom of Heaven og forståelsesquiz om renæssancen.',
    animationer: [
      { emne: '1.5.1', navn: 'Feudalkontrakt', sti: 'Historie/1.5.1_kildeanalyse_feudalkontrakt_23vv.html',
        beskrivelse: 'Analyser en kildetekst om feudalkontrakten mellem lensherre og vasal.' },
      { emne: '1.5.2', navn: 'Kingdom of Heaven', sti: 'Historie/1.5.2_quiz_kingdom_heaven.html',
        beskrivelse: 'Quiz om de historiske pointer i og fejl fra filmen Kingdom of Heaven.' },
      { emne: '1.5.3', navn: 'Renæssance', sti: 'Historie/1.5.3_quiz_renassance_lektie_vv216_220.html',
        beskrivelse: 'Forståelsesquiz om renæssancen baseret på læsestof s. 216-220.' },
    ] },
  { kode: '2.1', navn: 'Kolonisering', side: 'Historie/samling_2.1_opdagelsesrejsende.html',
    beskrivelse: 'Byg en interaktiv tidslinje over opdagelsesrejserne fra Marco Polo til erobringen af Malakka.',
    animationer: [
      { emne: '2.1.1', navn: 'Tidslinje', sti: 'Historie/2.1.1_tidslinje_opdagelsesrejsende.html',
        beskrivelse: 'Træk begivenhederne ned til det rette årti på en interaktiv tidslinje over opdagelsesrejserne 1300-1520.' },
    ] },
  { kode: '2.2', navn: 'Revolutioner', side: 'Historie/samling_2.2_revolutioner.html',
    beskrivelse: 'Sammenfattende quiz om enevælde, oplysningstid, den amerikanske og den franske revolution.',
    animationer: [
      { emne: '2.2.1', navn: 'Revolutionernes kraft', sti: 'Historie/2.2.1_opsamlingsquiz.html',
        beskrivelse: 'Sammenfattende quiz med hints og forklaringer om enevælde, oplysningstid, den amerikanske og den franske revolution.' },
    ] },
  { kode: '2.3', navn: 'Ideologier', side: 'Historie/samling_2.3_ideologier.html',
    beskrivelse: 'Det frie marked, socialismen, industrialiseringen i England, fabriksregler fra 1851 og en tidslinje over ideologierne.',
    animationer: [
      { emne: '2.3.1', navn: 'Det frie marked', sti: 'Historie/2.3.1_Frit_marked.html',
        beskrivelse: 'Markedssimulator, historiske scenarier og forståelsesquiz om udbud, efterspørgsel og Adam Smiths økonomiske liberalisme.' },
      { emne: '2.3.2', navn: 'Socialismen: Karl Marx', sti: 'Historie/2.3.2_Socialisme_Marx.html',
        beskrivelse: 'Samfundspyramide, fabrikssimulator om udbytning, historisk tidslinje og kildeøvelse om Karl Marx, klassekamp og Det kommunistiske manifest.' },
      { emne: '2.3.3', navn: 'Quiz: industrialisering', sti: 'Historie/2.3.3_quiz_industrialisering_england.html',
        beskrivelse: 'Forståelsesquiz om Englands politik, landbrug, tekstilindustri, dampmaskine, jernbane og hvorfor England kom først (VV2 s. 73-79).' },
      { emne: '2.3.4', navn: 'Kilde 23: fabriksregler', sti: 'Historie/2.3.4_kildeanalyse_fabriksregler.html',
        beskrivelse: 'Trin for trin-kildeanalyse af fem fabriksregler fra Whittaker & Sons (1851). Gæt hvad reglen siger om 1800-tallet, og hvordan forholdene er i dag.' },
      { emne: '2.3.5', navn: 'Tidslinje: ideologier', sti: 'Historie/2.3.5_tidslinje_ideologi_industri.html',
        beskrivelse: 'Træk begivenhederne ned til det rette årti på en interaktiv tidslinje over industrialisering og ideologier 1750-1910.' },
      { emne: '2.3.6', navn: 'Syregalgen: ideologier', sti: 'superanimationer/spil_syregalgen/index.html#historie',
        beskrivelse: 'Gæt fagord om industrialisering og ideologier bogstav for bogstav, før klassekammeraten på planken ryger i syrekarret.' },
    ] },
  { kode: '2.3b', navn: 'Velfærdsstaten', side: 'Historie/samling_2.3b_velfaerdsstaten.html',
    beskrivelse: 'Velfærdsstaten 1950-1970: fra land til by, finansminister, en valgplakat fra 1960, Keynes og skemaet over velfærdsstatens fire faser.',
    animationer: [
      { emne: '2.3b.1', navn: 'Fra land til by', sti: 'Historie/velfaerd_fra_land_til_by/index.html',
        beskrivelse: '100 personer viser, hvad befolkningen levede af fra 1940 til 1989. Sortér erhvervene i sektorer, træk i årsskyderen, og find året, hvor industrien overhaler landbruget.' },
      { emne: '2.3b.2', navn: 'Finansminister', sti: 'Historie/velfaerd_finansminister/index.html',
        beskrivelse: 'Du styrer økonomien gennem fire år fra storkonflikten i 1956 til løn- og prisstoppet i 1963. Læs avisen, vælg selv, se prisen, og sammenlign med regeringens valg.' },
      { emne: '2.3b.3', navn: 'Valgplakat 1960', sti: 'Historie/velfaerd_valgplakat_1960/index.html',
        beskrivelse: 'Kildeanalyse af en valgplakat fra 1960. Ni spørgsmål om afsender, modtager, budskab og virkemidler. Hvert rigtigt svar bliver til en sætning i din egen analyse.' },
      { emne: '2.3b.4', navn: 'Keynes', sti: 'Historie/velfaerd_keynes/index.html',
        beskrivelse: 'Keynes\' teori i tre dele: pengenes kredsløb, gas og brems gennem otte år og Socialdemokratiets økonomiske politik fra 1953 til krisen i 1974.' },
      { emne: '2.3b.5', navn: 'Fire faser', sti: 'Historie/velfaerd_fire_faser/index.html',
        beskrivelse: 'Udfyld skemaet over velfærdsstatens udvikling, ét felt ad gangen. Skriv nøgleordene, vælg svar, og kobl hver fase til de tre grundforklaringer.' },
    ] },
  { kode: '2.4', navn: 'Kold krig', side: '',
    beskrivelse: 'Fra varm til kold krig: Hvem vil være historie-millionær? til gentagelse af modulerne. Spillene ligger på historiebog.dk.',
    animationer: [
      { emne: '2.4.1', navn: 'Millionær: modul 1', sti: 'https://historiebog.dk/kold-krig/millionaer/index.html',
        beskrivelse: 'Hvem vil være historie-millionær? 15 spørgsmål fra let til svært om modul 1, med livliner og en forklaring efter forkerte svar.' },
      { emne: '2.4.2', navn: 'Millionær: modul 2-4', sti: 'https://historiebog.dk/kold-krig/millionaer-2-4/index.html',
        beskrivelse: 'Hvem vil være historie-millionær? Gentag modul 2-4 med 46 spørgsmål. Spil igen, og du får nye spørgsmål.' },
    ] },
 ],
};
