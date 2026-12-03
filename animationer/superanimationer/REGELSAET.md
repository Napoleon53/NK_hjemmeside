# Regelsættet for superanimationerne

Gælder, når en superanimation bygges, bygges om eller gennemgås. Samlet 1. dec. 2026 efter Niels' ja: 75 regler blev til 25, modstrid er afgjort, og tjeklisten står til sidst. Niels' ord, datoerne og eksemplerne står i `REGELSAET_BILAG.md` under de gamle numre.

**Numrene.** De nye regler hedder R1 til R27 og er faste (R26 kom til 1. dec. 2026, R27 3. dec. 2026). README'erne henviser til de gamle numre ("regel 19a"). De står i parentes efter hver regel og i bilaget. Er bilaget og dette ark uenige, gælder dette ark. `CLAUDE.md` og README'ens "Fælles krav" viger også for det.

Målgruppen er den svage elev på 16-18 år, der klikker, før den læser.

## Tre slags faner

| Slags | Eksempler | Hvad der gælder |
|---|---|---|
| **Forsøg og begreb** | Karret, Varm og vej, Stemplet | Alle regler. |
| **Regning** | Mængdeberegningsskemaet, Hypoteserne, Målekolben | Alle regler. "Grafikken først" (R4) er skemaet eller udregningen med "?" i den tomme plads. Træk (R11) og Fri leg (R18) er frivillige. |
| **Træning og spil** | navngivning, Afstem uden kugler, Samlebåndet, Find fejlen | Loftet (R14) og Fri leg (R18) gælder ikke. I et spil er klikket svaret (R9). Trin kun i en gennemgang, der kan springes over. |

Slagsen skrives i animationens README for hver fane.

## Skærmen

**R1. To steder at kigge.** Kortet øverst i midten spørger og har svarene. Scenen viser det, spørgsmålet handler om. Tavlen er en del af scenen. Svar, knapper og tal står aldrig i et panel; betjeningen sidder på apparaterne. (1, 2, 29)

**R2. Opgaverækken.** Op til 10 opgaver står i en smal række øverst med nummer og et kort navn, og "↺ Start forfra" yderst til højre. Har fanen flere end 10, står listen i et panel på 300 px, som kun har listen. Mønster for rækken: `sc5.8` fane 1. Mønster for panelet: `sc1.4` fane 2 (24 reaktioner). (3)

**R3. Én helhed, der står stille.** Kortet har en fast plads, og scenen hopper, zoomer og skifter aldrig størrelse, fordi kortet skifter. Figuren er stor og samlet, også på en stor skærm, og der er ingen store tomme huller. Zoom og små vinduer skalerer alt som én helhed (`faelles/skala.js`), intet overlapper, og siden kan ikke scrolles. Tjekkes altid i **1229 x 552**, **1536 x 690** (Niels' skærm) og **1920 x 1080**. (4, 32, 47, 50, 73)

**R4. Kan gennemføres uden at læse.** Grafikken stiller spørgsmålet først: en tom plads med "?" og gul ramme dér, hvor svaret skal være, én genkendelig ting som målestok, og samme skilt, farve og tal i scenen og i skemaet. Prøven: Dæk kortets tekst til. Kan eleven se, hvad der mangler, og hvad der skal gøres nu? Teksten er hjælp, ikke vejen ind. (71)

**R5. Intet sker, mens eleven kigger et andet sted.** En bevægelse, der sker én gang, begynder dér, hvor øjnene er, og fører dem videre, én ting ad gangen. Bedst: Eleven sætter den selv i gang med et klik på tingen, ét skridt pr. klik. Ellers begynder den ved det, eleven lige har klikket på eller skrevet. Hvert skridt varer ca. et sekund, resultatet bliver stående, og en stille knap **Se igen** viser det én gang til. Et dobbeltklik springer aldrig noget over. (72)

## Spørgsmålet og svaret

**R6. Stort, kort og kan stå alene.** Spørgsmålet (eller handlingen) står halvfedt på sin egen linje i tydeligt større skrift og fylder **højst to linjer**, også i 1229 x 552. Kan eleven svare på det alene? Skal eleven tælle på tegningen, siger kortet det ("Tæl de hele CaCl₂ i luppen"), og det, der skal tælles i, har gul kant. Betingelsen (hvilket glas, før eller efter) står i det. Indledning og spørgsmål slås sammen, når det kan lade sig gøre. Tal, der står på etiketter i scenen, gentages ikke. Ingen beskeder om skærmen ("Glasset er skjult"). (5, 5a, 6, 65)

**R7. Konkret sprog og rigtig kemi.** Ordet kommer før symbolet: "absorbansen (A)". Aldrig "c" alene, men "koncentrationen af NOCl". Kemibogens sprog: intet talesprog (ikke "Kom én dråbe mere i", "svømmer frit" eller "løb ud", men "Tilsæt én dråbe" og "de Cl⁻, der ikke har reageret"), ingen tankestreger, ingen indskudte sætninger, intet påhængt ", og ...", stort efter kolon, og helst intet kolon (heller ikke i boblerne: "Klik her", "Hæld"). Procent er ikke en enhed, men 1/100: Regn 5,00 g · 0,90 % = 0,0450 g og skriv aldrig "del med 100 %". Intet, der lærer eleven noget forkert som bivirkning. Sammenhængen mellem salt og ion (eller reaktant og produkt) forklares med **antalsforholdet** ("Hver CaCl₂ giver to Cl⁻"). Koefficienter er fine i et reaktionsskema, men der står aldrig, at man skal gange med koefficienten for at finde en stofmængde eller koncentration. (7, 9, 10, 34, 43)

**R8. Svarmulighederne.** Tre, korte (to-fire ord) og samme slags ting som spørgsmålet. De forkerte er fejl, elever faktisk laver, og hver har sin egen korte forklaring. Intet forkert svar må være halvrigtigt, den svage elevs måde at sige det rigtige på eller noget, andre lærebøger regner for rigtigt. På fane 1 og i første opgave på de andre faner vælger eleven; senere skriver eleven tallet i et felt i kortet. Formler vælges altid blandt tre. (8, 14, 54, 70)

**R9. Hvornår der skal trykkes Indsend svar.**

| Eleven | Bedømmes |
|---|---|
| vælger et svar eller skriver et tal | når der trykkes Indsend svar (eller Enter) |
| trækker noget hen på sin plads | straks, når det slippes |
| når et mål i scenen (en skyder, et rumfang) | af sig selv efter ½-1 sekund, når eleven selv ved, hvad målet er; Indsend svar er reserve |
| gætter | straks; gættet er gratis |
| spiller på tid | klikket er svaret |

En skyder eller knap må aldrig løse en opgave, eleven kan ramme ved at trække tilfældigt. Er det let at ramme tilfældigt, skal eleven først svare på, hvad målet er. Stjerne kun i første forsøg. (33, 39, 67; `CLAUDE.md` 24. okt.)

**R10. Rigtigt kan ikke overses, og det gives kun for et svar.** Har eleven svaret (valgt, skrevet et tal, trukket noget hen på sin plads eller bygget noget), bliver kortet grønt med et stort "✓ Rigtigt". **En handling, der kun er en besked ("Hæld vand i karret", "Klik på glasset"), giver aldrig "✓ Rigtigt".** Når scenen står stille, går kortet selv videre til spørgsmålet om det, eleven har gjort, og blinker én gang, så øjnene følger med. Det, handlingen har ændret, står som "?" til eleven har svaret, og **Se igen** kan bruges imens. Ingen opgave slutter med en handling. Bevæger noget sig, kommer kun "✓ Rigtigt" straks; forklaringen (én sætning om det, scenen viser) og **Næste** kommer, når scenen står stille. Efter et svar trykker eleven altid selv Næste, før der kommer noget nyt. Start forfra står aldrig, hvor Næste står. Rødt bruges kun om noget forkert. (66, 33, 39)

**R11. Svar med hænderne.** Hellere træk, byg og hæld end et "hvorfor"-spørgsmål med lange svar. Træk kun, når trækket viser noget i scenen; er svaret bare tekst, er det knapper. Et forkert træk glider roligt tilbage med en kort forklaring. (67)

## Stilladseringen

**R12. Fane 1 er fuldt stilladseret.** Hver opgave på fane 1, også den sidste, går i små trin ("Trin 2 af 5"), og hvert svar er et valg mellem tre. Et trin må aldrig kræve to tanker på én gang: Skal 0,60 L 0,50 M laves, spørges der først om 1,00 L, så om 0,60 L, så om skefuldene, og hvert svar får noget frem i scenen og på arket, *før* det næste spørgsmål. På de andre faner er den første opgave trinvis og begynder med én konkret handling, og der må eleven skrive tal. Er trinene mest vejledning, hedder de en gennemgang og kan springes over. Er opgaven løst før, er alt fremme fra start. (11, 12, 16, 52)

**R13. Delene dukker op, når de bruges.** Det, der ikke bruges endnu, er væk. Det gælder også glas, forsøg, rækker i tabeller og linjer på arket: Forsøg 3 og rækken til det kommer først frem i det trin, der bruger dem (Niels 3. dec. 2026: "det er god skik først at afsløre elementer når man kommer dertil, Husk også dette"). Kun **den næste** plads vises, som et stiplet omrids **uden navn** med "?". Den må ikke fylde mere end det, der er i brug. Svaret står aldrig i scenen, før eleven har svaret ("Y = ?"). Et skift fra ét forsøg til det næste er tydeligt: Det færdige forsøg siger selv "færdigt", det næste kommer frem, og kortet begynder med "Forsøg 1 er færdigt." Mønster: `sb1.1` fane 3. (13, 38, 17)

**R14. Loftet.** Højst **5 opgaver** pr. fane og **6 trin** pr. opgave. Hvert eksempel viser noget nyt. Det, der ikke er plads til, kan stå i Fri leg. Højst ét skift af reaktion eller opstilling pr. fane, og skiftet begynder med et roligt trin om det nye. (42, 51, 61)

**R15. Gør først, forklar bagefter.** Eleven gør handlingen, ser hvad der sker, og får så spørgsmålet om det. Et gæt bruges kun, når det handler om noget, scenen viser lige nu, og som eleven kan vide fra hverdagen. (64, 15)

**R16. Regning ét felt ad gangen.** En ny størrelse vises konkret, før den bruges i en formel. Skemaer fyldes ét felt ad gangen. Figurer, der ikke bruges i regningen, foldes ind. (35, 36)

**R17. Hjælp og lås.** Hvert trin har tre hint og så Vis svaret. Scenen er låst, mens kortet spørger; et klik får kortet til at blinke. (15)

## Opgaver, faner og klik

**R18. Mission først, fri leg ved siden af.** Fanen begynder i opgave 1 uden indledning. Det, der ikke kan vælges, er skjult. Knappen **Fri leg** ved Start forfra giver adgang til alt, hvor der er noget at lege med, og "Tilbage til opgaverne" fører tilbage. (57)

**R26. En highscore, når der er en færdighed at øve.** Et kort spil på tid (ca. ti runder) som sidste opgave på en af de senere faner, aldrig på fane 1, når animationen har en færdighed, det giver mening at øve på tid (at titrere til omslaget, at ramme en koncentration). Er der ingen, udelades spillet (Niels 3. dec. 2026: "reglen om highscore må gerne blødes op"). Eleven bruger det, animationen har lært, med klik i scenen, og klikket er svaret (R9). Point for rigtigt og for fart, en rekord og en top 10. Spillet er frivilligt: Resten af animationen kan gennemføres uden. Fælles kode: `faelles/highscore.js` (trintypen "spil"). Mønster: `sc6.1` fane 4 "Ram koncentrationen". En ny liste skrives i `.claude/highscore/NAESTE.md`, til Niels lægger en ny version af scriptet op; indtil da vises kun elevens egen rekord.

**R19. Titler låses op i takt.** Kommende opgaver er et nummer. Titler og fanenavne er sigende; et fagord er fint ("Mængdeberegningsskemaet"). Gamle #-adresser virker stadig. Undtagelse: ting på en reol må tages frit. (17, 18, 46)

**R20. Klik-opfordringer kun ved en handling.** Under et spørgsmål er der intet i scenen, der ligner en knap. Beder kortet om en handling, har præcis den ting gul ramme og en boble med pil, tæt på det, der sker. Boblen dækker aldrig tekst og forsvinder ved første klik. Kan en skyder ikke rammes på 10 sekunder, viser en gul markering målet. (19, 19a, 20, 21, 44)

## Makro og mikro

**R21. Glassene.** Tykt glas, synlig væske, store skalastreger. Glas i forsøget har en etiket **på** glasset med store sorte bogstaver. Små glas på en hylde er skarpe, har prop og navnet **under** sig. Et niveau, eleven skal bruge senere, står som en stiplet linje. (22, 23, 59)

**R22. Mikrofiguren.** Hældes glas sammen, eller skal glas sammenlignes, tegnes partiklerne direkte i store glas som i bogens figurer (`sc6.2` fane 3) og ikke i lupper over små glas. Ellers en lup: stor, med kegle fra glasset, højst ca. 20 partikler og ingen forklaring af farverne ved siden af. Tegningen vælges sådan:

| Partiklerne | Tegnes |
|---|---|
| ioner | én blank kugle pr. ion med formlen inde i (mindst 13,5 px), antal efter koncentrationen |
| mange molekyler i bevægelse (ligevægt, gas) | én rolig farve pr. stof, atomsymboler på, samme farver i skemaet |
| få, store molekyler, hvor formen er pointen | bogens kuglemodeller (grå C, hvid H, rød O); kun det, der skal ses, får en særlig farve |

Polære molekyler viser δ+ og δ−. Hydrogenbindinger er tynde og fint stiplede fra H til O. Det faste er en tæt blok, det flydende har luft imellem. (24, 25, 45, 56, 60, 62, 68)

**R27. Nye ChatGPT-figurer ved hver gennemgang.** Når en animation gennemgås eller bygges om, laves nye, detaljerede figurer med ChatGPT (`codex exec`) af de ting, eleven ser i scenen: glas, flasker, beholdere og apparater. De laves med gennemsigtig baggrund, gemmes som WebP i animationens `bil/`, og den tegnede figur bliver som reserve, til billedet er hentet. Væsker, farver, partikler og tal tegnes stadig af animationen oven på eller inden i figuren, så de kan ændre sig. Prompter og originaler ligger i `~/NK_Undervisning/animationsforslag/<mappe>-figurer/`. Mønster: `sc8.7` og `sb1.1`. Partikler i mikrofiguren tegnes som hidtil (R22). (Niels 3. dec. 2026: "husk det")

**R23. Rolig bevægelse.** Små partikler bevæger sig langsomt uden blink. Store molekyler har en fast plads og vugger højst. Et molekyle, eleven skal studere, drejer ikke af sig selv. Bevæger noget sig hele tiden, har fanen knappen Rolig fart (`faelles/rolig.js`). (26, 53, 63, 69)

## Tavle, skrift og hjælp

**R24. Tavlen.** Et roligt, lyst papir, der vokser linje for linje. Hver linje har et navn i ord og så regnestykket med enheder; den linje, kortet spørger om, har "?" og gul ramme. Loven eller reaktionsskemaet står stort lige ved kortet. Skemaets øverste række er reaktionsskemaet med + og ⇌, og en række siger kun det, der passer nu. Tal, eleven skal bruge, kan altid ses. Ingen versaler som overskrifter, ingen kraftigt fed skrift, ingen rullebjælke. (27, 28, 30, 37, 40, 41, 48, 49, 55)

**R25. Teori og Kemichael.** Teorien er et kort, lyst ark (`faelles/teori.css`) med formlen, højst ét eksempel og et link til afsnittet i Kemibogen. Kemichaels "Start præsentation" fjernes, når fanen gennemgås. Han kommer højst på slutkortet eller ved noget vildt og siger noget, en kemilærer kan stå inde for. (31, 58)

## Arbejdsgangen

Hele animationen tages ad gangen, alle faner i samme omgang.

1. Læs dette ark. Tag skærmbilleder af hver fane (`.claude/spoergsmaal-og-start/skud.mjs`), og se dem.
2. Skriv en kort liste over, hvad der ændres på hver fane, og vis Niels den. Siger han "begynd", bygges et første udkast med det samme.
3. Lav nye, detaljerede ChatGPT-figurer til scenen (R27). Byg. Kør selvtesten (`node .claude/spoergsmaal-og-start/selvtest.mjs <mappe>`), tilføj påstande for det nye, og lemp ingen grænser.
4. Gå tjeklisten igennem på skærmbilleder af hvert trin i de tre størrelser.
5. Vis Niels animationen på en ny port (`python3 .claude/spoergsmaal-og-start/server.py <port>` og `xdg-open`).
6. Skriv i animationens README, hvad der er ændret og hvorfor, og tekstrettelser i `.claude/spoergsmaal-og-start/ret/`.
7. Siger Niels noget, der gælder flere animationer, rettes den regel, det hører under, og hans ord skrives i bilaget.

## Tjeklisten

Hvert trin, på skærmbilledet:

- [ ] Dæk kortets tekst til: Kan jeg se, hvad der mangler, og hvad der skal gøres? (R4)
- [ ] Er spørgsmålet stort, højst to linjer og til at forstå alene? (R6)
- [ ] Står svaret ingen steder, før der er svaret? (R13)
- [ ] Er kun det fremme, opgaven er nået til (glas, forsøg, rækker i tabellen)? (R13)
- [ ] Kan intet klikkes under et spørgsmål, og er der kun én opfordring under en handling? (R20)
- [ ] Er der et stort "✓ Rigtigt" efter hvert svar og aldrig efter en handling? (R10)
- [ ] Sker der kun noget dér, hvor jeg lige har klikket eller skrevet? (R5)
- [ ] Er figuren det største på skærmen, uden tomme kasser og huller? (R3, R13)

Hver fane:

- [ ] Intet panel, højst 5 opgaver og 6 trin (R1, R2, R14)
- [ ] Ingen fejl i 1229 x 552, 1536 x 690 og 1920 x 1080 (R3)
- [ ] Fane 1: hver opgave i små trin, kun valg, også den sidste (R12)
- [ ] En af de senere faner slutter med en highscore, hvis der er en færdighed at øve (R26)
- [ ] Opgaven kan ikke løses ved at klikke, til tallet passer (R9)
- [ ] Teori-ark, Rolig fart og ingen præsentation (R23, R25)
- [ ] Glas, flasker og apparater er nye ChatGPT-figurer (R27)
