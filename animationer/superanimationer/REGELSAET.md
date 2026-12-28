# Generation 3-opskriften

Opskriften gælder, når en superanimation bygges, bygges om eller gennemgås. Den hed før "Regelsættet for superanimationerne". 1. dec. 2026 blev 75 regler samlet til R1-R25, og 5. dec. 2026 blev de gennemgået igen og blev til denne opskrift (Niels: "gennemgår alle reglerne en mere gang, og kalder det en generations 3-opskrift"). Niels' ord, datoerne og eksemplerne står i `REGELSAET_BILAG.md`.

**Numrene.** Reglerne hedder R1 til R33 og er faste. R26 kom til 1. dec., R27 3. dec., R28 til R31 5. dec., R32 8. dec. og R33 19. dec. 2026. README'erne henviser til de gamle numre ("regel 19a"). De står i parentes efter hver regel og i bilaget. Er bilaget og dette ark uenige, gælder dette ark. `CLAUDE.md` og README'ens "Fælles krav" viger også for det.

**Opskrift, ikke dogme.** Reglerne er en opskrift, ikke et dogme. Ved hver regel tænkes der over, om den giver mening i netop denne animation, eller om den bliver påtaget. Giver den ikke mening, droppes den, og det står i README'en og nævnes, når udkastet vises. Eksempel: `sb1.4` har ingen udfordring (R29), fordi kapløbet ikke har en færdighed, der kan gøres svær, og det er fint. Niels 5. dec. 2026: "jeg synes nemlig ikke vores regler skal være dogmatiske.. der skal være plads til at du tænker over om det overhovedet giver mening eller bliver påtaget (husk det).. den store ulempe ved regler, er at det nogle gange forhindrer dig i at tage gode valg."

Målgruppen er den svage elev på 16-18 år, der klikker, før den læser. Den stærke elev skal også udfordres (R29).

## Tre generationer af animationer

Niels 5. dec. 2026: "jeg er begyndt at se mine animationer i 3 generationer".

1. **Første generation** er én HTML-fil, ofte med én fane. Den viser noget.
2. **Anden generation** er superanimationerne: én mappe med flere faner og mere komplekse sammenhænge. Eleven udforsker.
3. **Tredje generation** følger denne opskrift. Eleven bygger forståelsen op ved at svare, og figuren vokser med hvert svar. Kendetegnene er bogens metode og ord (R28), en fane 1 uden indledning, som er let at forstå (R12), dele, der dukker op, når de bruges (R13), skarp og kort tekst (R6, R7), Indsend svar og et stort "✓ Rigtigt" (R9, R10), højst ca. 12 spørgsmål pr. fane og resten som ekstraopgaver (R14), nye figurer i fotostil (R27), en udfordring til sidst (R29), en highscore på sin egen fane med Øv uden tid, hvor der er en færdighed at øve (R26), en slutfejring (R30), knappen Nulstil alt (R31) og den fælles opgavemotor (`faelles/opgavemotor.js`).

En animation er løftet til tredje generation, når den er gennemgået efter dette ark, og det står i dens README og i rækkefølgen sidst i arket.

## Fanernes forløb

Animationen går fra det lette til det svære, og stilladset bliver mindre undervejs:

| Hvor | Hvad eleven gør | Stilladset |
|---|---|---|
| **Fane 1** | ser princippet ske, gerne bogens figur gjort levende | fuldt: små trin, kun valg mellem tre (R12) |
| **De midterste faner** | bruger princippet på nye eksempler og regner | første opgave i trin, derefter færre trin og felter til tal (R12) |
| **Sidste faglige fane** | bruger princippet, hvor animationen ikke har vist vejen | mindst: udfordringen (R29) |
| **Highscorefanen** (hvis der er en) | øver en færdighed på tid eller uden tid | intet: klikket er svaret (R26) |

Når alle faglige faner er klaret, kommer slutfejringen (R30).

Hver fane er en af tre slags. Slagsen skrives i animationens README for hver fane.

| Slags | Eksempler | Hvad der gælder |
|---|---|---|
| **Forsøg og begreb** | Karret, Varm og vej, Stemplet | Alle regler. |
| **Regning** | Mængdeberegningsskemaet, Hypoteserne, Målekolben | Alle regler. "Grafikken først" (R4) er skemaet eller udregningen med "?" i den tomme plads. Træk (R11) og Fri leg (R18) er frivillige. Arbejdet foregår på tavlen, og eleven kan vælge minispørgsmålene fra (R33). |
| **Træning og spil** | navngivning, Afstem uden kugler, Samlebåndet, Find fejlen | Loftet (R14) og Fri leg (R18) gælder ikke. I et spil er klikket svaret (R9). Trin kun i en gennemgang, der kan springes over. |

## Bogen

**R28. Bogen først.** Animationen bygger på sit afsnit i Kemibogen, og afsnittet læses, før der bygges. Bygger afsnittet på et C-afsnit, læses det også. Metoden, fagordene, eksemplerne, tallene og figurerne er bogens, og animationen opfinder aldrig en tredje vej. Afviger animationen fra bogen eller fra et ønske, Niels har givet før, vælges det ikke i stilhed: Afvigelsen nævnes, når udkastet vises, med et forslag om, hvad der skal rettes, bogen eller animationen. Eksempel: Første udkast af `sb4.4` fandt oxidationstallet på en ny måde, som hverken var B4.3's (hver binding til hydrogen tæller −1) eller C-bogens 8.3 (elektronegativiteten). (Niels 5. dec. 2026)

## Skærmen

**R1. To steder at kigge.** Kortet øverst i midten spørger og har svarene. Scenen viser det, spørgsmålet handler om. Tavlen er en del af scenen. Svar, knapper og tal står aldrig i et panel. Betjeningen sidder på apparaterne. (1, 2, 29)

**R2. Opgaverækken.** Opgaverne står i en smal række øverst med nummer og et kort navn, og "↺ Start forfra" står yderst til højre. Loftet er 5 opgaver (R14), men en træningsfane kan have op til 10 i rækken. Har en træningsfane flere end 10, står listen i et panel på 300 px, som kun har listen. Mønster for rækken: `natron` fane 1. Mønster for panelet: `afstemning` fane 2 (24 reaktioner). (3)

**R3. Én helhed, der står stille.** Kortet har en fast plads, og scenen hopper, zoomer og skifter aldrig størrelse, fordi kortet skifter. Figuren er stor og samlet, også på en stor skærm, og der er ingen store tomme huller. Zoom og små vinduer skalerer alt som én helhed (`faelles/skala.js`), intet overlapper, og siden kan ikke scrolles. Tjekkes altid i **1229 x 552**, **1536 x 690** (Niels' skærm) og **1920 x 1080**. (4, 32, 47, 50, 73)

**R4. Kan gennemføres uden at læse.** Grafikken stiller spørgsmålet først: en tom plads med "?" og gul ramme dér, hvor svaret skal være, én genkendelig ting som målestok, og samme skilt, farve og tal i scenen og i skemaet. Farver, eleven skal skelne imellem, er også forskellige i lyshed (orange mod mørkegrøn), så farveblinde elever kan følge med. Prøven: Dæk kortets tekst til. Kan eleven se, hvad der mangler, og hvad der skal gøres nu? Teksten er hjælp, ikke vejen ind. (71)

**R5. Intet sker, mens eleven kigger et andet sted.** En bevægelse, der sker én gang, begynder dér, hvor øjnene er, og fører dem videre, én ting ad gangen. Bedst: Eleven sætter den selv i gang med et klik på tingen, ét skridt pr. klik. Ellers begynder den ved det, eleven lige har klikket på eller skrevet. Hvert skridt varer ca. et sekund, resultatet bliver stående, og en stille knap **Se igen** viser det én gang til. Et dobbeltklik springer aldrig noget over. (72)

## Spørgsmålet og svaret

**R6. Stort, kort og kan stå alene.** Spørgsmålet (eller handlingen) står halvfedt på sin egen linje i tydeligt større skrift og fylder **højst to linjer**, også i 1229 x 552. Det gælder også, når opgaven står på tavlen og ikke på kortet (Niels 19. dec. 2026: "kan du ikke altid stille spørgsmål på en ny linje?"). Kan eleven svare på det alene? Skal eleven tælle på tegningen, siger kortet det ("Tæl de hele CaCl₂ i luppen"), og det, der skal tælles i, har gul kant. Betingelsen (hvilket glas, før eller efter) står i spørgsmålet. Indledning og spørgsmål slås sammen, når det kan lade sig gøre. Tal, der står på etiketter i scenen, gentages ikke. Ingen beskeder om skærmen ("Glasset er skjult"). **Er der ikke plads, deles trinnet i to, eller forklaringen kortes. Emnet skæres aldrig væk for at spare plads** (Niels 5. dec. 2026: "teksten er blevet for kort ... det bliver for indforstået"). (5, 5a, 6, 65)

**R7. Skarpt sprog og rigtig kemi.** Skarpt betyder, at spørgsmålet selv nævner stoffet eller atomet ("carbonatomet med OH-gruppen"), størrelsen ("oxidationstallet", "antallet af elektroner") og bruger bogens fagord og verber ("afgive", "optage", "tilsætte"). Uskarpt: "Hvad tæller de 2 bindinger?" Skarpt: "Hvor mange elektroner har carbonatomet delvist optaget fra hydrogen?" Uskarpt: "Fortynd saltsyren tre gange mere." Skarpt: "Fortynd saltsyren med en faktor 1.000 igen." Prøven: Kunne spørgsmålet stå blandt bogens opgaver? Ordet kommer før symbolet: "absorbansen (A)". Aldrig "c" alene, men "koncentrationen af NOCl". Intet talesprog (ikke "Kom én dråbe mere i", "svømmer frit", "altså" eller "Husk", men "Tilsæt én dråbe" og "de Cl⁻, der ikke har reageret"), ingen tankestreger, ingen indskudte sætninger, intet påhængt ", og ...", stort efter kolon, og helst intet kolon (heller ikke i boblerne: "Klik her", "Hæld"). Procent er ikke en enhed, men 1/100: Regn 5,00 g · 0,90 % = 0,0450 g, og skriv aldrig "del med 100 %". Intet, der lærer eleven noget forkert som bivirkning. Sammenhængen mellem salt og ion (eller reaktant og produkt) forklares med **antalsforholdet** ("Hver CaCl₂ giver to Cl⁻"). Koefficienter er fine i et reaktionsskema, men der står aldrig, at man skal gange med koefficienten for at finde en stofmængde eller koncentration. (7, 9, 10, 34, 43)

**R8. Svarmulighederne.** Tre, korte (to-fire ord) og samme slags ting som spørgsmålet. De forkerte er fejl, elever faktisk laver, og hver har sin egen korte forklaring. Intet forkert svar må være halvrigtigt, den svage elevs måde at sige det rigtige på eller noget, andre lærebøger regner for rigtigt. På fane 1 og i første opgave på de andre faner vælger eleven. Senere skriver eleven tallet i et felt i kortet. Formler vælges altid blandt tre. (8, 14, 54, 70)

**R9. Hvornår der skal trykkes Indsend svar.**

| Eleven | Bedømmes |
|---|---|
| vælger et svar eller skriver et tal | når der trykkes Indsend svar (eller Enter) |
| trækker noget hen på sin plads | straks, når det slippes |
| når et mål i scenen (en skyder, et rumfang) | af sig selv efter ½-1 sekund, når eleven selv ved, hvad målet er. Indsend svar er reserve |
| gætter | straks. Gættet er gratis |
| spiller på tid | klikket er svaret |

En skyder eller knap må aldrig løse en opgave, eleven kan ramme ved at trække tilfældigt. Er det let at ramme tilfældigt, skal eleven først svare på, hvad målet er. Stjerne kun i første forsøg. (33, 39, 67; `CLAUDE.md` 24. okt.)

**R10. Rigtigt kan ikke overses, og det gives kun for et svar.** Har eleven svaret (valgt, skrevet et tal, trukket noget hen på sin plads eller bygget noget), bliver kortet grønt med et stort "✓ Rigtigt". **En handling, der kun er en besked ("Hæld vand i karret", "Klik på glasset"), giver aldrig "✓ Rigtigt".** Når scenen står stille, går kortet selv videre til spørgsmålet om det, eleven har gjort, og blinker én gang, så øjnene følger med. Det, handlingen har ændret, står som "?", til eleven har svaret, og **Se igen** kan bruges imens. Ingen opgave slutter med en handling. Bevæger noget sig, kommer kun "✓ Rigtigt" straks. Forklaringen (én sætning om det, scenen viser) og **Næste** kommer, når scenen står stille. Efter et svar trykker eleven altid selv Næste, før der kommer noget nyt. Start forfra står aldrig, hvor Næste står. Rødt bruges kun om noget forkert. (66, 33, 39)

**R11. Svar med hænderne.** Hellere træk, byg og hæld end et "hvorfor"-spørgsmål med lange svar. Træk kun, når trækket viser noget i scenen. Er svaret bare tekst, er det knapper. Et forkert træk glider roligt tilbage med en kort forklaring. (67)

**R32. Titlen giver ikke svaret.** Der spørges aldrig om det, der står i opgavens titel i opgaverækken (eller i fanens navn): i opgaven "Ethanol" skal eleven ikke svare ethanol. Er der et sådant spørgsmål, rettes **spørgsmålet**, ikke titlen. Titlerne bliver de korte, sigende navne ("Ethanol", "Propan-1-ol og propan-2-ol"); omskrevne titler som "Tallet i navnet" eller "En OH-gruppe på ethan" er dårligere. Spørgsmålet spørger i stedet om noget, titlen ikke siger, fx "Hvad fortæller eth- i ethanol?" eller "Hvad fortæller tallet 1 i propan-1-ol?", eller det udgår, og svaret kommer frem af sig selv. En titel, der nævner flere af svarmulighederne ("Pentan og butan-1-ol" over "Hvilket stof har det højeste kogepunkt?"), giver ikke svaret væk, og en opgave, der beder eleven bygge et bestemt stof, må gerne hedde stoffets navn. Selvtesten tjekker, at intet rigtigt svar står alene i titlen. Niels 8. dec. 2026: "Der skal også være en regel i animationerne om at der aldrig må blive spurgt til noget som er navnet på fanen.. fx skal man svare ethanol i fanen om ethanol", og samme aften: "Jeg synes faktisk ikke det var fanerne der skulle ændres.. Det var nok nærmere spørgsmålene.. Hvis du ændrer nogle andre, så undgå at ændre fanerne.. men nærmere spørgsmålene".

## Stilladseringen

**R12. Fane 1 er fuldt stilladseret, og stilladset bliver mindre.** Hver opgave på fane 1, også den sidste, går i små trin ("Trin 2 af 5"), og hvert svar er et valg mellem tre. Fane 1 må gerne være komisk nem, for den skal kun vise princippet. Et trin må aldrig kræve to tanker på én gang: Skal 0,60 L 0,50 M laves, spørges der først om 1,00 L, så om 0,60 L, så om skefuldene, og hvert svar får noget frem i scenen og på arket, *før* det næste spørgsmål. På de andre faner er den første opgave trinvis og begynder med én konkret handling, og der må eleven skrive tal. Derefter bliver trinene færre fane for fane, så eleven til sidst løser en opgave i ét stykke (R29). Er trinene mest vejledning, hedder de en gennemgang og kan springes over. Er opgaven løst før, er alt fremme fra start. (11, 12, 16, 52)

**R13. Delene dukker op, når de bruges.** Det, der ikke bruges endnu, er væk. Det gælder også glas, forsøg, rækker i tabeller og linjer på arket: Forsøg 3 og rækken til det kommer først frem i det trin, der bruger dem (Niels 3. dec. 2026: "det er god skik først at afsløre elementer når man kommer dertil, Husk også dette"). Kun **den næste** plads vises, som et stiplet omrids **uden navn** med "?". Den må ikke fylde mere end det, der er i brug. Svaret står aldrig i scenen, før eleven har svaret ("Y = ?"). **Svaret flyver kun ned i scenen, hvor det udfylder et "?"** (et felt i skemaet, en linje på arket, en etiket). Er der intet "?" at udfylde, bliver svaret på kortet; det flyver aldrig hen til et tilfældigt glas (Niels 5. dec. 2026, "husk det"). Delene kommer ikke bare af sig selv: Eleven bygger dem helst selv ind i figuren, én ad gangen, med et klik eller et svar, som i Byg figuren (Niels 12. dec. 2026 om hylden og grafen i `kogepunkt`: "der må gerne være lidt mere bygfiguren elementer.. så tingene ikke bare selv spawner"). Et skift fra ét forsøg til det næste er tydeligt: Det færdige forsøg siger selv "færdigt", det næste kommer frem, og kortet begynder med "Forsøg 1 er færdigt." (13, 38, 17)

**R14. Loftet.** Antallet af spørgsmål følger antallet af **nye fagord** på fanen. Loftet nedenfor er ikke et mål: En fane med mange nye begreber kan have brug for flere introducerende spørgsmål, en fane uden nye fagord har få (Niels 19. dec. 2026: "Det er nemlig ikke en regel, at der skal være mange spørgsmål.. det skal flugte lidt med antallet af nye fagord"). Højst **5 opgaver** pr. fane og **6 trin** pr. opgave. Udfordringerne (R29) tæller med i de 5 opgaver. Det obligatoriske program på en fane stiller højst ca. **12 spørgsmål**, færre, når svarene kræver regning eller aflæsning. Antallet følger kompleksiteten: Op til **14 små spørgsmål** er fint, når hvert spørgsmål spørger om noget nyt (et svært skridt delt op i små trin), men undgå 10+ spørgsmål, der gentager sig (Niels 6. dec. 2026 om `sb6.2`, hvor pH = pKₛ blev til fire små spørgsmål). Et spørgsmål er et trin, hvor eleven svarer; en handling som "Hæld" eller "Mål" tæller ikke. Hvert eksempel viser noget nyt. Det, der ikke er plads til, bliver en **ekstraopgave**: en selvstændig opgave sidst i rækken med "+" og stiplet kant, som er låst, til de obligatoriske opgaver er klaret, og som er frivillig (`frivillig: true` i `faelles/opgavemotor.js`). Kortet tilbyder den med "Ekstraopgave →" ved siden af "Videre til ...". Ellers kan det stå i Fri leg. Højst ét skift af reaktion eller opstilling pr. fane, og skiftet begynder med et roligt trin om det nye. Målestok fra `sb5.1`: Fane 1 med 11 lette valg var god, fane 2 med 11 aflæsninger og et spil på ti runder var for meget. Niels 5. dec. 2026: "man mister lidt gejsten og koncentrationen ... man kunne jo eventuelt blot få nogle af spørgsmålene, som mere selvstændige ekstraopgaver, som er tilgængelig når man er færdigt med det obligatoriske program, husk dette". Niels samme dag: "Det er fint at efterlade 1-2 opgaver som frivillige udfordringer." Mønster: `sb5.1` fane 2 (7 spørgsmål og 3 målinger, Byg farven som ekstraopgave) og `ioner` fane 2 (Carbon og neon og Jern som udfordringer). (42, 51, 61)

**R15. Gør først, forklar bagefter.** Eleven gør handlingen, ser, hvad der sker, og får så spørgsmålet om det. Et gæt bruges kun, når det handler om noget, scenen viser lige nu, og som eleven kan vide fra hverdagen. (64, 15)

**R16. Regning ét felt ad gangen.** En ny størrelse vises konkret, før den bruges i en formel. Skemaer fyldes ét felt ad gangen. Figurer, der ikke bruges i regningen, foldes ind. (35, 36)

**R33. Trin for trin eller Regn selv.** På en regnefane må kortet ikke bombardere eleven med minispørgsmål, når arbejdet kan foregå på tavlen. Tavlen har derfor en synlig kontakt med to valg øverst til højre, og eleven kan skifte når som helst. Den står ikke på kortet, hvor den ligner en svarknap (Niels 20. dec. 2026: "ja, flyt dem ned på tavlen i de andre også"; `regnSelv.paaTavlen`):

- **Trin for trin:** de små spørgsmål på kortet, ét felt ad gangen (R12, R13, R16).
- **Regn selv:** Kortet viser kun opgaven. Udregningen skrives op på tavlen, og linjerne kommer én ad gangen (Niels 20. dec. 2026: "ikke at alle tallene skal spørges om på en gang (lade spørgsmålene komme en ad gangen)"; før stod alle felter åbne). Ét tryk på Indsend svar bedømmer de åbne felter: De rigtige bliver stående på tavlen, og de forkerte kan rettes. De tre hint og Vis svaret findes stadig (R17). **Felterne skal kunne ses med det samme** (Niels 19. dec. 2026: "ikke 100% klart hvor man forventer inputtet"): tomme og hvide med mørk tekst på tavlen, aldrig et eksempel inde i feltet, og den gule boble "Skriv svaret her" ved ét felt ad gangen med eksemplet under ("fx 2,5 · 10⁻⁴ M", et tal, der aldrig er svaret). Mønster: `visHer` i `ph_beregninger/js/tavle.js`.

**Formel, mellemregning, facit.** I begge modes skriver eleven selv hver linje op: først formlen med symboler, så tallene og til sidst facit med knapperne **Vis facit** og **Tjek facit**. Mellemregningen åbner først, når formlen er rigtig, og facit først, når mellemregningen er. Vis facit koster ikke stjernen. Et svar på kortet skriver aldrig formel og tal på tavlen for eleven. Kendte størrelser står uden farver, og en molarmasse kommer først frem, når den skal bruges. (Niels 20. dec. 2026 om `titrering_eddike`: "Det er netop mellemregningen der er svær at skrive op, så der skal eleven være mere på banen (også selvom det er trin for trin", "husk alt dette til andre". Motoren: `trinvis` i `faelles/opgavemotor.js`, i gen 3-udkastene.)

**Regn selv er at skrive op, ikke at taste facit ind.** Kun ét skridt er fremme ad gangen. Eleven skriver selv formlen eller trækker den sammen af brikker, når den er svær at skrive, og vælger aldrig mellem færdige formler. Eleven sætter selv tal og enheder ind, og knappen Beregn kan regne facit ud, når mellemregningen er rigtig. Kortet siger med en hel sætning, hvad der skal gøres nu. (Niels 24. dec. 2026 om `syrestyrke`: "det vigtigste i "regn selv" er at man selv opskriver mellemregninger og enheder", "Regn selv betyder ikke at det skal være indforstået og at man skal gætte sig frem til betydningen")

**Kontakten er der kun, når den gør en forskel** (Niels 27. dec. 2026: "andre gange kommer der bare det samme", "blot så man ikke bliver snydt"). Prøven: Hvad slipper eleven for, når hjælpen slås fra? Er svaret "ikke noget", eller er opgaverne korte, er der ingen kontakt. Ellers hedder den **Hjælpetrin** (til eller fra) i stedet for Trin for trin / Regn selv: Fra betyder, at de ekstra skridt er væk (brikkerne til formlen, de små spørgsmål), så eleven skriver tallene med enhed direkte, og i en afstemning, at hele skemaet er åbent. Forklaringen på kortet er der i begge stillinger: hvad der skal findes, og hvad der skal skrives (Niels: "Det skal stadig være nemt at forstå.. man skal bare ikke helt få ligesåmeget hjælp"). Hele reglen står i `~/NK_Undervisning/gen3/OPGAVE.md` under "Hjælpetrin-runden" og går forud for resten af R33 om kontakten.

Fanens første opgave begynder i Trin for trin og viser metoden. Fra anden opgave begynder de i Regn selv. Har eleven selv valgt en af dem, huskes valget. Et skift midt i en opgave bevarer det, eleven har skrevet, og stjerner og gennemførelse er ens. Felterne på tavlen er ikke i strid med R1, for tavlen er en del af scenen. Den friere mode hedder ikke Fri leg, som er at lege i scenen (R18). Kvalitative faner har ikke kontakten; dér styres mængden af R14. Den ligger som et tilvalg i `faelles/opgavemotor.js`, bygget første gang til `titrering_eddike`. (Niels 19. dec. 2026, "husk dette"; "Første opgave i trin, så frit" er hans valg)

**R17. Hjælp og lås.** Hvert trin har tre hint og så Vis svaret. Scenen er låst, mens kortet spørger. Et klik på scenen får kortet til at blinke. (15)

## Opgaver, faner og klik

**R18. Mission først, fri leg ved siden af.** Fanen begynder i opgave 1 uden indledning. Det, der ikke kan vælges, er skjult. Knappen **Fri leg** ved Start forfra giver adgang til alt, hvor der er noget at lege med, og "Tilbage til opgaverne" fører tilbage. (57)

**R29. Udfordringen til sidst.** Den sidste fane slutter som regel med en til tre opgaver, der kræver ægte forståelse. Eleven bruger princippet, hvor animationen ikke har vist vejen: et stof, eleven ikke har set (en alkohol med to OH-grupper), en baglæns opgave ("Glasset blev grønt, og der dannedes en keton. Hvilken alkohol var det?") eller en løsning med én typisk elevfejl, som eleven klikker på. Eleven svarer stadig med valg, felter og klik i scenen, så det svære ligger i tanken og ikke i teksten. Opgaverne hedder "Udfordring" i opgaverækken og er frivillige: Fanen er gennemført uden dem (`frivillig: true` og `knap: "Udfordring →"` på opgaven i `faelles/opgavemotor.js`, fra `sb5.1`). Som ekstraopgaverne (R14) er de låst, til fanens obligatoriske opgaver er klaret. Stilladset er det mindste i animationen, men hint og Vis svaret findes stadig (R17), og udfordringen holder sig inden for bogens stof (R28). Spillet (R26) øver en færdighed på sin egen fane, og udfordringen tester forståelsen. Mangler animationen en udfordring, der giver mening, udelades den. (Niels 5. dec. 2026)

**R26. En highscore på sin egen fane, når der er en færdighed at øve.** Et kort spil (ca. ti runder), når animationen har en færdighed, det giver mening at øve (at titrere til omslaget, at ramme en koncentration). Er der ingen, udelades spillet (Niels 3. dec. 2026: "reglen om highscore må gerne blødes op"). Spillet står aldrig gemt inde i en fane med opgaver, men på sin egen fane sidst i animationen, som hedder "Highscore" og kun har spillet (`spilfane: true` i `faelles/opgavemotor.js`). Spillets navn står på startkortet; i toplinjen er der ikke plads til det. Den sidste faglige fane peger videre til den. Eleven bruger det, animationen har lært, med klik i scenen, og klikket er svaret (R9). Der er altid to måder at spille på, og begge kommer af sig selv fra `faelles/highscore.js` (trintypen "spil"). **Spil på tid** giver point for rigtigt og for fart, en rekord og en top 10. **Øv uden tid** har intet tidspres, viser forklaringen efter hvert svar, venter på Næste og kommer aldrig på listen. Spillet er frivilligt og tæller ikke med i slutfejringen (R30). Niels 5. dec. 2026: "highscoren aldrig må være gemt inde i en fane. Den skal have sin egen fane (og det skal altid være muligt at lave en softcore-udgave, hvor man ikke spiller med samme tidspres (måske endda ingen tidspres), men hvor man så ikke kan komme på highscores (husk dette)". Viser det sig, at færdigheden ikke er værd at øve, slettes spillet, også når det er bygget. Niels 5. dec. 2026 om `sb5.1`: "jeg synes egentlig ikke den færdighed der trænes i denne highscore-fane 5 er det værd. Så jeg synes bare at vi skal slette fane 5". Mønster: `koncentration` fane 5 "Highscore" med Ram koncentrationen. En ny liste skrives i `.claude/highscore/NAESTE.md`, til Niels lægger en ny version af scriptet op. Indtil da vises kun elevens egen rekord.

**R19. Titler låses op i takt.** Kommende opgaver er et nummer. Titler og fanenavne er sigende, og et fagord er fint ("Mængdeberegningsskemaet"). Gamle #-adresser virker stadig. Undtagelse: Ting på en reol må tages frit. (17, 18, 46)

**R20. Klik-opfordringer kun ved en handling.** Under et spørgsmål er der intet i scenen, der ligner en knap. Beder kortet om en handling, har præcis den ting gul ramme og en boble med pil, tæt på det, der sker. Rammen går uden om både tingen og dens navneskilt. Boblen dækker aldrig tekst og forsvinder ved første klik. **Et klik på boblen eller inden for den gule ramme tæller som et klik på tingen** (`hvadHer` i `faelles/opgavemotor.js`; Niels 5. dec. 2026, "husk det"). En knap står ved det, den virker på, og ikke på bordkanten, hvor ingen kigger. Kan en skyder ikke rammes på 10 sekunder, viser en gul markering målet. (19, 19a, 20, 21, 44)

**R30. Slutfejring og afsluttende besked.** Når eleven har klaret alle de faglige faner, fyres et kort fyrværkeri af i flammefarver, og bagefter kommer et lyst slutkort med "Du har klaret hele animationen", en liste "Det kan du nu" med tre-fire punkter i bogens ord, én sætning om, hvad eleven kan prøve nu, og knapperne "Highscore →" (når animationen har en highscore) og "Luk". Ekstraopgaver, udfordringer og spillet tæller ikke med. Det sker én gang, og med Rolig fart kommer kun kortet. Konfettien ved en klaret fane bliver som før. Animationen skriver det som ét kald i sin `app.js`: `NK.Opgavemotor.slut({ navn, punkter, tekst, knap })`. Niels 5. dec. 2026: "Lav gerne slutfejring (måske ikke bare alm konfetti) og afsluttende besked, når man har klaret alt i en animation (husk det)." Mønster: `koncentration` (med Highscore →) og `sb5.1` (uden).

**R31. Nulstil alt.** Yderst til højre i toplinjen står knappen "Nulstil alt". Den spørger først ("Nulstil alt?" med Fortryd og Nulstil alt), sætter så alle opgaver på alle faner tilbage til start, sletter stjernerne og går til fane 1. Rekorderne i highscoren og elevens navn bliver. Knappen kommer af sig selv fra `faelles/opgavemotor.js` i alle animationer på motoren. Er der ikke plads til fanerne i toplinjen, rykker motoren dem lidt tættere sammen. "Start forfra" i opgaverækken nulstiller som før kun fanen. Niels 5. dec. 2026: "en mulighed for at genstarte alt i animationen.. måske skal den ligge helt oppe i højre hjørne.. "Nulstil alt". Det skal være en generel regel".

## Makro og mikro

**R21. Glassene.** Tykt glas, synlig væske, store skalastreger. Glas i forsøget har en etiket **på** glasset med store sorte bogstaver. Små glas på en hylde er skarpe, har prop og navnet **under** sig. Et niveau, eleven skal bruge senere, står som en stiplet linje. (22, 23, 59)

**R22. Mikrofiguren.** Hældes glas sammen, eller skal glas sammenlignes, tegnes partiklerne direkte i store glas som i bogens figurer (`formel_og_aktuel` fane 3) og ikke i lupper over små glas. Ellers en lup: stor, med kegle fra glasset, højst ca. 20 partikler og ingen forklaring af farverne ved siden af. Tegningen vælges sådan:

| Partiklerne | Tegnes |
|---|---|
| ioner | én blank kugle pr. ion med formlen inde i (mindst 13,5 px), antal efter koncentrationen |
| mange molekyler i bevægelse (ligevægt, gas) | én rolig farve pr. stof, atomsymboler på, samme farver i skemaet |
| få, store molekyler, hvor formen er pointen | bogens kuglemodeller (grå C, hvid H, rød O). Kun det, der skal ses, får en særlig farve |

Der står aldrig "0" af en ion: Der er altid lidt af både H₃O⁺ og OH⁻. Er der under én i luppens rum, står der "under 1", eller tallet gives som vandmolekyler pr. ion ("1 H₃O⁺ pr. 555 H₂O", mønster: `ph_skalaen`). Polære molekyler viser δ+ og δ−. Hydrogenbindinger er tynde og fint stiplede fra H til O. Det faste er en tæt blok, og det flydende har luft imellem. Partikler må ikke have samme farve som væsken, de står i. Mængderne følger forsøget: Det, der tilsættes i overskud i laboratoriet (fx saltsyre til magnesium), er også i overskud på tegningen. Sammenstød går så langsomt, at et menneske kan følge dem. (24, 25, 45, 56, 60, 62, 68)

**R27. Nye figurer i fotostil ved hver gennemgang.** Når en animation gennemgås eller bygges om, laves de ting, eleven ser i scenen (glas, flasker, beholdere, apparater, mad og rum), forfra med ChatGPT (`codex exec`). **Den foretrukne stil er fotostilen fra 19. dec. 2026:** ægte produktfotos i et fotograferet rum med rigtige materialer og rigtigt lys, ikke tegninger og ikke blanke 3D-figurer (Niels: "Ja wauvv!!!" og "Jeg er helt vild med den").

- **Aldrig den gamle figur som forlæg.** ChatGPT får hverken den gamle figur, dens mål eller dens beskrivelse. Ellers bliver den nye en variant af den gamle (Niels 19. dec. 2026: "nogle gennemgange med chatgpt har været alt for konservativ (og være varianter af den gamle stil)"). Koden retter sig efter fotoet, ikke omvendt. Er før og efter svære at kende fra hinanden i rigtig størrelse, er løftet ikke stort nok.
- **Brug det fælles først:** rummet i `faelles/fotorum.js` (laboratorium eller køkken), gaskammeret i `faelles/fotokammer.js` og udstyret i `~/NK_Undervisning/animationsforslag/loeft-19-dec/kit/`. Samme ting ser ens ud i alle animationer.
- **Koden tegner stadig** væsker, farver, partikler, tal, skalaer, etiketter, molekyler, strukturformler og grafer, så de kan ændre sig og læses skarpt. Partikler i mikrofiguren tegnes som hidtil (R22).
- **Filerne** gemmes som WebP i animationens `foto/`. Prompter og originaler ligger i `~/NK_Undervisning/animationsforslag/<mappe>-figurer/` eller `loeft-19-dec/`, hvis README har opskriften.
- **Gælder animationer.** Kemibogens figurer følger bogens egne regler.

Mønster: `koncentration`, `titrering_eddike`, `kogepunkt` og `ligevaegt_intro`. (Niels 3. dec. 2026: "husk det"; stilen 19. dec. 2026)

**R23. Rolig bevægelse.** Små partikler bevæger sig langsomt uden blink. Store molekyler har en fast plads og vugger højst. Et molekyle, eleven skal studere, drejer ikke af sig selv. Bevæger noget sig hele tiden, har fanen knappen Rolig fart (`faelles/rolig.js`). Roen tjekkes ved hver gennemgang, også den lette, med animationen i bevægelse og ikke kun på stillbilleder: Ryster, vibrerer eller blinker noget i normal fart, dæmpes det i selve animationen; Rolig fart er en ekstra hjælp, ikke løsningen (Niels 12. dec. 2026 om `kogepunkt`: "Husk også at kigge efter om animationerne er rolige at kigge på.. jeg synes den her vibrerer for meget"). (26, 53, 63, 69)

## Tavle, skrift og hjælp

**R24. Tavlen.** Et roligt, lyst papir, der vokser linje for linje. Hver linje har et navn i ord og så regnestykket med enheder. Den linje, kortet spørger om, har "?" og gul ramme. Loven eller reaktionsskemaet står stort lige ved kortet. Skemaets øverste række er reaktionsskemaet med + og ⇌, og en række siger kun det, der passer nu. Tal, eleven skal bruge, kan altid ses. Overskrifterne på arket kan læses alene ("Forsøg 1: kobber i saltvand", ikke "Kobber først"). Ingen versaler som overskrifter, ingen kraftigt fed skrift, ingen rullebjælke. (27, 28, 30, 37, 40, 41, 48, 49, 55)

**R25. Teori og Kemichael.** Teorien er et kort, lyst ark (`faelles/teori.css`) med formlen, højst ét eksempel og et link til afsnittet i Kemibogen. Teorien bruger samme metode og ord som afsnittet (R28). Kemichaels "Start præsentation" fjernes, når fanen gennemgås. Han kommer højst på slutkortet eller ved noget vildt og siger noget, en kemilærer kan stå inde for. (31, 58)

## Arbejdsgangen

Hele animationen tages ad gangen, alle faner i samme omgang.

1. **Læs.** Læs denne opskrift og bogens afsnit (R28). Tag skærmbilleder af hver fane (`.claude/spoergsmaal-og-start/skud.mjs`), og se dem. Tjek naboanimationerne og bogens henvisninger, så to animationer ikke viser det samme.
2. **Byg første udkast med det samme**, når Niels beder om næste animation. Niels 5. dec. 2026: "det gør ikke noget med et lidt skævt 1. udkast, men det er bedst hvis der ikke er alt for meget at rette op på." Kun et stort valg (en fane fjernes, en metode, bogen ikke bruger) spørges der om først, kort og med en anbefaling.
3. **Figurer og kode.** Lav nye figurer i fotostil (R27). Byg på `faelles/opgavemotor.js` i en kopi i scratchpad, så en synkronisering i en anden chat ikke tager halvfærdigt arbejde med, og læg den ind, når alt er grønt. Kør selvtesten (`node .claude/spoergsmaal-og-start/selvtest.mjs <mappe>`), også med gemte og ødelagte fremskridt fra et tidligere besøg. Tilføj påstande for det nye, og lemp ingen grænser.
4. **Tjek.** Gå tjeklisten igennem på skærmbilleder af hvert trin i de tre størrelser. Læs alle kortets tekster i rækkefølge med R6, R7 og R28 for øje.
5. **Vis.** Vis Niels animationen på en ny port (`python3 .claude/spoergsmaal-og-start/server.py <port>` og `xdg-open`). Beskeden er kort: hvad der er nyt, afvigelser fra bogen og højst tre åbne spørgsmål. Intet tekstark.
6. **Skriv ned.** Skriv i animationens README, hvad der er ændret og hvorfor. Ret rækkefølgen sidst i dette ark.
7. **Lær.** Siger Niels noget, der gælder flere animationer, rettes den regel, det hører under, og hans ord skrives i bilaget.

## Gen 3-køen

Fra 19. dec. 2026 bygges nr. 18 til 63 i rækkefølgen nedenfor som udkast i `~/NK_Undervisning/gen3/` og ikke i hjemmesidens mapper. Niels starter hvert byggeri fra startmenuen (Byg næste gen 3), ser udkastet på gennemsynssiden og godkender det, før det erstatter gen 2. Se `README.md` dér. Beder han om "den næste animation" i en chat, så spørg, om den skal bygges i chatten eller i køen, og ret status i `koe.json`, så den ikke bygges to gange.

Omfanget er **fuld gen 3, men sjælen bliver** (Niels' valg 19. dec. 2026): Animationen kommer på opgavemotoren med nye figurer, ekstraopgaver og slutfejring, og forsøgene, idéerne og påskeæggene flyttes med over. Det afløser "Den lette gennemgang" for animationerne i køen; afsnittet gælder stadig for de andre. En legeanimation beholder sin frie start.

## Den lette gennemgang

Fra 8. dec. 2026 er gennemgangen af en animation, der virker, som regel en let gennemgang og ikke en ombygning. Niels 8. dec. 2026: "nogle animationerne faktisk har lidt hyggelig sjæl, og jeg frygter lidt at vi bare bulldozer henover en del arbejde fordi vi gerne vil gøre det helt uniformt", og om regneanimationerne: "jeg er lidt i tvivl om hvorvidt de kvantiative animationer helt skal følge præcis samme procedure.. det kan også blive dumbet en del ned".

**Det, der bliver:** motoren, fanerne, forsøgene, påskeæggene og det, der giver animationen sin egen stemning. Der bygges ikke om på `faelles/opgavemotor.js`, og der kommer ingen nye faner, highscore eller slutfejring, medmindre Niels beder om det. Regneopgaver beholder felterne til tal: Fane 1-stilladset med valg mellem tre (R12) bruges kun, hvor det ikke gør regningen for let.

**Det, der rettes,** er det, der gør animationen svær at komme ind i:

1. Kemichaels "Start præsentation" fjernes, og fanen begynder i opgave 1 (R18, R25).
2. Den første opgave på hver fane kan forstås uden at læse en indledning: spørgsmålet står stort på kortet, og det, der skal klikkes på, har gul ramme (R4, R6, R20).
3. Teksterne er skarpe og korte med bogens ord og tal, og intet spørgsmål spørger om opgavens titel (R7, R28, R32).
4. Fejl og layout tjekkes i de tre skærmstørrelser (R3), og animationen ses i bevægelse: Ryster eller vibrerer noget, dæmpes det (R23).
5. Glas, flasker, apparater og rum, der ikke er i fotostil, bliver det (R27).

Den lette gennemgang bruger tjeklisten nedenfor som et blik, ikke som krav, der skal bygges om for. Er en hel fane svær at forstå, foreslås en ombygning af netop den fane, kort og med en anbefaling.

**Kaffekoppen** er skjult overalt (CLAUDE.md), men bliver, hvor den spiller sammen med animationen: hydronen i kaffen i `syrebasereaktioner` og metalstangen i kaffen i `spaendingsraekken`. Der er Kemichael kun med for påskeæggets skyld. Niels 8. dec. 2026: "Jeg synes faktisk kaffekoppen skulle blive i de 2 forsøg hvor den spillede sammen med resten af animaitonen."

**En animation, der fungerer godt,** får kun præsentationen taget ud og et kort blik, uden nye figurer og uden at noget bygges om. Ser gennemgangen en egentlig fejl, spørges Niels først. Første gang 8. dec. 2026 om `grundstofudstilling` (Niels: "Jeg synes forresten grundstofudstillingen er en ret velfungerende animation. Er du sikker på om, at der overhovedet skal være større ændringer her?").

**En legeanimation,** hvor eleven frit hælder, ryster og prøver sig frem, begynder ikke i opgave 1, og opgaverne låser ikke scenen. Den frie leg kommer først, og opgaverne er et tilbud ved siden af. Punkt 1 gælder derfor kun præsentationen. Passer animationen slet ikke til opgaveformen, får den kun de små rettelser og sættes bagerst i køen som en særlig animation, der kræver et større stykke arbejde. Første gang 10. dec. 2026 om `blandbarhed` (Niels: "det er sådan en lege animation, som er blevet gjort meget bundet.. og nu er det bare en quiz.. Den her egner sig ikke til det nye format").

## Tjeklisten

Hvert trin, på skærmbilledet:

- [ ] Dæk kortets tekst til: Kan jeg se, hvad der mangler, og hvad der skal gøres? (R4)
- [ ] Er spørgsmålet stort, højst to linjer og til at forstå alene? (R6)
- [ ] Nævner spørgsmålet selv stoffet og størrelsen med bogens ord og uden talesprog? (R7)
- [ ] Står svaret ingen steder, før der er svaret? Spørges der om noget, der står i opgavens titel, så ret spørgsmålet, ikke titlen (R13, R32)
- [ ] Er kun det fremme, opgaven er nået til (glas, forsøg, rækker i tabellen)? (R13)
- [ ] Kan intet klikkes under et spørgsmål, og er der kun én opfordring under en handling? (R20)
- [ ] Er der et stort "✓ Rigtigt" efter hvert svar og aldrig efter en handling? (R10)
- [ ] Sker der kun noget dér, hvor jeg lige har klikket eller skrevet? (R5)
- [ ] Er figuren det største på skærmen, uden tomme kasser og huller? (R3, R13)

Hver fane:

- [ ] Følger metoden, ordene og eksemplerne bogens afsnit, og er hver afvigelse nævnt for Niels? (R28)
- [ ] Intet panel, højst 5 opgaver, 6 trin og ca. 12 spørgsmål; resten er ekstraopgaver (R1, R2, R14)
- [ ] Passer antallet af spørgsmål til antallet af nye fagord? (R14)
- [ ] Regnefane: skyderen Hjælpetrin kun, hvor den giver færre skridt; kortene uden hjælpetrin kan forstås alene; første opgave med hjælpetrin og resten uden, og hele fanen kan gennemføres uden (R33)
- [ ] Ingen fejl i 1229 x 552, 1536 x 690 og 1920 x 1080 (R3)
- [ ] Fane 1: hver opgave i små trin, kun valg, også den sidste (R12)
- [ ] Er stilladset mindre end på fanen før? (R12)
- [ ] Sidste fane: en udfordring, der kræver forståelse, hvis der er en, der giver mening (R29)
- [ ] Opgaven kan ikke løses ved at klikke, til tallet passer (R9)
- [ ] Teori-ark, Rolig fart og ingen præsentation (R23, R25)
- [ ] Er fanen rolig at se på i normal fart, uden rysten, vibration og blink? (R23)
- [ ] Glas, flasker, apparater og rum er i fotostil, lavet uden den gamle figur som forlæg, og løftet kan ses med det samme ved siden af den gamle (R27)

Hele animationen:

- [ ] Highscoren har sin egen fane sidst med Spil på tid og Øv uden tid, hvis der er en færdighed at øve (R26)
- [ ] Slutkort med "Det kan du nu", når alle faglige faner er klaret (R30)
- [ ] Nulstil alt i toplinjen, og fanerne kan være der i 1229 x 552 (R31)

## Rækkefølgen

Status 5. dec. 2026. De fleste animationer er stadig anden generation. Listen rettes, hver gang en animation er løftet (arbejdsgangen, trin 6). T-numrene er de gamle fanenumre fra `.claude/spoergsmaal-og-start/NAESTE_CHAT.md`.

**Løftet til tredje generation** (bygget om på opgavemotoren 1.-5. dec. 2026):

| Animation | Status |
|---|---|
| `koncentration` (T14-T16) | godkendt |
| `formel_og_aktuel` (T17, T35) | godkendt |
| `korrosion` (T20, T21, T39) | godkendt |
| `ikke_ligevaegt_og_indgreb` (T26) | godkendt |
| `mohrtitrering` (T18) | godkendt |
| `ph_skalaen` (T19, T37) | godkendt |
| `reaktionshastighed` (T22, T23) | godkendt 5. dec. efter runde T22e (koncentreret klorin, Mg med syre i overskud) |
| `thiosulfat` (T24, T25) | godkendt 5. dec. efter runde T24e-T24g (2,0 mM, fjerde glas ved 50 °C, ca.-fordobling, ingen udfordring, se "Opskrift, ikke dogme"). Bogens B1.2 er rettet til de samme tal |
| `saltbygger` (T44) | godkendt |
| `oxidation_af_alkoholer` (T27) | godkendt 5. dec. |
| `absorptionsspektre` (T28) | godkendt 5. dec. efter runde T28c, hvor highscorefanen Ram farven blev slettet. Fire faner (Lys og farver, Spektret, Konjugeringen, Chromoforen). Første animation med ekstraopgave, slutfejring og Nulstil alt |
| `spektrofotometri` (T29) | godkendt 6. dec. efter runde T29b (fane 2 uden V_før, fane 3 med 14 hjælpespørgsmål om akserne, enhederne, skæringen b og a = ε · l, aktuel koncentration [E129]). Fire faner efter B5.3 og T8.4 (Standardrækken, Standardopløsningerne, Ligningen, Nitrit), ekstraopgave på fane 3, udfordringerne Åvandet og Den grønne sodavand (T7.5) på fane 4, ingen highscore |
| `titreringssimulator` (T30) | bygget 5.-6. dec. som første udkast, mens Niels var væk; runde T30b 6. dec. efter Niels' feedback: pH = pKₛ bygget op i fire små spørgsmål på fane 1 (13 spørgsmål), mol eller mmol efter elevens valg på fane 2. **Godkendt 12. dec. 2026** efter skærmbilleder (Niels: "Alt er godt og klar til godkendelse"); den gamle simulator bliver bag linket i teorien. Tre faner efter B6.6 (Titrerkurven, Ukendt syre, Indikatoren), udfordringen Syre X på fane 3, ingen highscore. Den gamle simulator ligger i `simulator/` |
| `log_p_og_log_d` (T31, T43) | **18. dec. 2026: bygget om til tre faner, ikke set endnu.** Fane 1 Log P (uændret), fane 2 Log D og pH (tragtene og kurven slået sammen, 12 svar, stofliste med 48 stoffer i fri leg), fane 3 Tegn et lægemiddel (molekylemotorens tavle, overslag over log P og pKₛ, anslået kurve; formelberegningen er nu en udfordring, som i opgave B8.2.12). Afsnittet er B8.2. Før det: bygget 6. dec. som runde T31; **godkendt 12. dec. 2026** efter skærmbilleder, med formlen på fane 4 som i bogen. Mærket "log D = log P = 1,2" er skjult i Mavesæk og blod, til mavesækken er besvaret. Fire faner efter B8.3 (Log P, Log D, Kurven, Beregn log D): tragt A og B fra opgave B8.3.5, kurven tegnes med pH-knappen, eksemplet med acetylsalicylsyre og tilnærmelsen for amfetamin. Formlen følger bogen på fane 4 (ikke bag en kontakt Svær som i november), udfordringen "Hvornår er log D = 0?" løses med CAS, ingen highscore. Figurerne fra 4. dec. er genbrugt |
| `ioner` (ny, C 2.1 og 2.2) | Ioner og Ionernes navne bygget 5. dec. og samme dag samlet til én animation med fire faner efter Niels' ønske; i menuen som C2 nr. 1, med udfordring og highscore |
| `salt_i_vand` (før `sc2.1_salt_i_vand`; T6, T32) | godkendt 8. dec. 2026 efter runde T32-T32c ("Denne animation er godkendt og færdig nu"); ny mappe og plads efter Kemikalielageret samme dag. Tre faner efter C 2.3 og 2.4 (Opløsningen, Let og tungt, Varmt og koldt), grænsen 2 g som i bogen, omrøring knuser ikke længere krystallen (morteren gør), udfordringen "Hvor varmt?" på fane 3, ingen highscore, ingen Kemichael. Opløselighedskurven står ikke i C-bogen |
| `alkoholer_og_syrer` (T11, T33) | **godkendt 18. dec. 2026** (Niels: "Den er godkendt og færdig nu"). Bygget 8. dec. som runde T33 og samme aften rettet efter Niels' feedback (T33b: én ethan på fane 1, OH-gruppen flyttes på molekylet, syreopgaverne begynder med ethansyre, polær kan slippes på OH-gruppen, to ekstra svære highscorerunder); kogepunktsfanen bliver (Niels 8. dec.); T33c: butansyre og methansyre er ét trin med + og −; T33d: titlerne er de oprindelige, og spørgsmålene om navnene er rettet efter R32 (eth- i ethanol, tallet 1 i propan-1-ol, enden i propan-2-ol; ethansyres navn kommer frem af sig selv). T33e: nyt ChatGPT-glas med prop på fane 3 (det gamle blev ikke tegnet, fordi kaldet, der henter figurerne, faldt ud i T33). Fem faner efter C 4.5 (Grupperne, Navnene, I vand, Kogepunktet, Highscore): fane 1 fuldt stilladseret (ethan, ethanol og ethansyre, zigzagformlen), navnene med tal (propan-1-ol og propan-2-ol, butansyre, methansyre), T11's lup og tommelfingerregel på fane 3, bogens kogepunkttabel med termometre og lup på fane 4. Udfordringerne Pentan-3-ol (fane 2) og Pentan og butan-1-ol (fane 4), highscoren Navne på tid (liste `alkoholer_og_syrer` venter i .claude/highscore/NAESTE.md). Figurerne fra 4. dec. er genbrugt |
| `titrering_eddike` | **godkendt 23. dec. 2026**. Den første fra gen 3-køen, bygget 19. dec. og rettet efter Niels' feedback 19.-21. dec. Fire faner efter C 7.5 (Titreringen, Beregningen, Sammenligning af forsøg, Highscore), ingen Kemichael. Fane 2 har Trin for trin og Regn selv (R33), og eleven skriver selv formel, mellemregning og facit. Udfordringen Den forkerte flaske på fane 3, highscoren Titrer på tid (liste `titrering_eddike`, udrullet 22. dec.) |
| `organisk_syntese` (T41) | **godkendt 27. dec. 2026**. Fra gen 3-køen, bygget 19. dec. og rettet efter Niels' feedback 27. dec. Tre faner efter B4.5 og B4.7 (Ordren, Syntesekortet, Fabrikken), ingen Kemichael og ingen highscore. Fabrikken er et taktisk spil uden ur, hvor eleven planlægger en uge ad gangen og sammenligner sit overskud med det bedst mulige. I menuen under 4.7 |
| `polysaccharider` | **godkendt 27. dec. 2026**. Fra gen 3-køen, bygget 19. dec. og rettet efter Niels' feedback 27. dec. Tre faner efter B7.3 (Byg kæden, Forgreninger, Spyt og iod), ingen Kemichael og ingen highscore. Fane 1 begynder med maltose, kapløbet på fane 2 begynder med et gæt, og på fane 3 er Tre hvide stoffer en udfordring og Det hele samlet en bonusopgave med seks spørgsmål fra alle tre faner |

Ingen af de første ti har en udfordring endnu (R29). Den lægges ind, næste gang animationen er på bordet.

Reglerne fra 5. dec. (R14's spørgsmålsloft, R26's egen fane, R30 og R31) kom efter de fleste af animationerne ovenfor. Runde T28c samme aften (Niels: "ret gerne de andre allerede nu") bragte alle 12 på højde:

- Nulstil alt (R31) og slutfejringen (R30) er i alle 12.
- Highscoren har sin egen fane "Highscore" med Øv uden tid i `koncentration` (fane 5), `formel_og_aktuel` (4), `mohrtitrering` (4), `ioner` (5) og `sb4.4` (4). `sb5.1` har ingen highscore.
- Spørgsmålene er talt (R14) af `faelles/_selvtest_t28.js` i hver selvtest. Ekstraopgaver blev det til i `koncentration` ("Lav en opløsning" på fane 1 og "Fra masse til koncentration" på fane 3) og `formel_og_aktuel` ("Sukker" og "Aluminiumsulfat" på fane 1, "Fra masse til ion" på fane 2 og "Husk antalsforholdet" på fane 3, hvor "To salte i ét glas" er udfordring), og i `ioner` (fane 1 "Ionens størrelse"; udfordringerne "Carbon og neon" og "Jern" på fane 2, "Find fejlen" på fane 3 og "Udfordring" på fane 4) og `sc2.2` (udfordringen "Den ukendte ion" på fane 3). Niels: "reducer gerne bare nu. Det er fint at efterlade 1-2 opgaver som frivillige udfordringer."
- Lidt over ca. 12 er accepteret på fanerne med lette valg: `sb4.4` fane 1 og 2 (13) og `sc2.2` fane 1 (13). Fane 1 i `koncentration` (14) og `formel_og_aktuel` (13) fik 6. dec. en ekstraopgave mere (Niels: "du må gerne gøre en opgave frivillig i de 2 omtalte").

**Næste i rækken** (rettet 8. dec. 2026; fra 19. dec. bygges nr. 18-63 i gen 3-køen, kemi C først, og den aktuelle rækkefølge står i `~/NK_Undervisning/gen3/koe.json`). Først de 15 animationer, der stadig har Kemichaels knap "Start præsentation". De får en let gennemgang (se "Den lette gennemgang" ovenfor), `syrebasereaktioner` først og resten i menuens rækkefølge. Niels 8. dec. 2026: "lige nu vi skal skubbe alle de animationer som har en 'start præsentationen' op forreste i køen, og så primært have fokus på at lave en lettilgængelig gennemgang". Derefter resten i den gamle rækkefølge. `lightergas` var nr. 5, men har ingen præsentation og blev sat tilbage (Niels: "jeg synes måske at lightergas er fin på nuværende tidspunkt").

| Nr. | Animation | Generation nu | Gennemgang |
|---|---|---|---|
| 5 | `syrebasereaktioner` (T36) | 2 | let, **færdig 8. dec. 2026**: Parrene før Produkterne, syren til venstre, kaffekoppen bliver |
| 6 | `grundstofudstilling` | 2 | kun præsentationen ud (fungerer godt), **færdig 8. dec. 2026** |
| 7 | `kemikalielageret` (T7) | 2, fane 1 løftet | let, **færdig 9. dec. 2026**: præsentationen ud, reolen til venstre på lave og brede skærme (1229 × 552), startkortet på samlebåndet viser altid kontakterne og Start, kontakten Valgmuligheder (tre svar på de to første glas pr. hylde, derefter skriver eleven selv, og kontakten kan slås til igen); figurerne er fra 4. og 8. dec. og er ikke fornyet |
| 8 | `faeldningsreaktioner` (før `sc2.4_faeldningsreaktioner`) | 2 | let, **færdig 10. dec. 2026**: præsentationen ud, handlingen halvfed på egen linje med bogens ord, ✓ Rigtigt, skala.js, + og − vandret; ny mappe samme aften |
| 10 | `vand_eller_heptan` | 3 | stor (Niels: "kan bruge en større gennemgang"), **bygget 10. dec. 2026, venter på Niels**: fire faner på opgavemotoren (Vand og heptan, Polære grupper, Tommelfingerreglen med udfordringen "To OH-grupper", Highscore), Kemichael og urinstof ud, fri leg på fane 1, 6 mL og 2 mL i glassene, nyt reagensglas (stativet beholdt). Bogens links til `blandbarhed` går hertil. **Godkendt 12. dec. 2026** (Niels: "Vand eller heptan er færdig") |
| 11 | `kogepunkt` (T9) | 2, fane 1 løftet | let og så større gennemgang af fane 1 og 2, **bygget 12. dec. 2026, venter på Niels**: Let: præsentationen ud (Kemichael kun ved ros og tændstikken), `body.stort` med ✓ Rigtigt, kortere forklaringer, Kemichaels boble fri af kortet. Større (Niels: "Der sker for meget på den animaiton fane 2", "jeg synes den her vibrerer for meget", "så tingene ikke bare selv spawner"; valgte "Fane 1 og 2"): rolig væske i modellen og ingen gule kontaktprikker (R23); fane 1 bygger hylden række for række og trækker selv kogepunkterne ind på kurven (R13); fane 2 er tre opgaver i trin uden panel (Samme formel, Kontaktfladen, 2-methylbutan): glassene trækkes fra et stativ ned i vandbadet, og eleven lægger selv to molekyler op ad hinanden, så kontaktfladen lyser op som i bogens figur. Samme aften efter Niels: termometeret står på 0 og har kun håndtag, når det må bruges; zigzagformler og kogepunkter over vinduerne; målingerne bliver stående med Næste; fane 3: det kogende stofs molekyler skubber sig løs af de andres væske. Ingen nye figurer. **Godkendt 12. dec. 2026** (Niels: "Ja nu er den god. Vi er helt færdig!") |
| 12 | `zigzagformler` | 2 | let. **Fanen Opløselighed er taget ud 10. dec. 2026** (Niels: "fjern gerne opløselighedstab fra zigzagformler"; reglen ejes af `vand_eller_heptan` og `alkoholer_og_syrer` fane 3), tre faner. Let gennemgang **bygget 12. dec. 2026, venter på Niels**: præsentationen ud (Kemichael kun ved ros, når en fane er klaret); `body.stort` med spørgsmålet stort og ✓ Rigtigt; Zigzag → strukturformel stopper efter H-atomerne med ✓ Rigtigt og Videre til molekylformlen; bogens ord på kortet (hver ende og hvert knæk er et C-atom; isomerer har samme molekylformel, men forskellig strukturformel); Navne har hint i to trin; intet ryster (rød kant, orange lys i isomerlisten, ingen vrik eller puls); ingen konfetti pr. svar; vinduet med klistermærket under kortet. Samme dag efter Niels ("næsten for nem ... så bliver man stoppet når man rammer loftet"): Zigzag har intet loft ved molekylets antal C; eleven tæller selv, tælleren røber ikke tallet, og et forkert antal giver "for mange" eller "for få". Ingen nye figurer (tegnetavle). Afvigelser: cis/trans er B3.4, alkenerne C 4.4; felterne står stadig i panelet. **Godkendt 17. dec. 2026** (Niels: "zigzag er fint") med én tilføjelse samme dag: kortet Tavlen i panelet med genvejene og knappen Ryd tavlen ("for svært at slette formlerne igen") |
| 13 | `fedtstoffer` (T10) | 2, fane 2 løftet | let og to nye opgaver før ordrerne på fane 1, **bygget 17. dec. 2026, venter på Niels**: præsentationen ud, `body.stort` med ✓ Rigtigt, kortets plads så scenen ikke hopper. Niels: "jeg overvejer om der er noget, som skulle gå lidt forud for dette.. enten om opbygning af triglyceridet ... eller måske lidt fokus på C=C og sammenhæng med fedttyper" og valgte begge i bogens rækkefølge: Fedtsyrerne (find dobbeltbindingerne, mættet, mono- og polyumættet på fliserne) og Byg et fedtstof (OH-grupper, vandet med ? til eleven har svaret, tre vandmolekyler, triglycerid). "lad overgangen til ordrene være noget man selv klikker sig ind i": eget kort med knappen Første ordre →. Ordrekortet har kravet som stort spørgsmål og kunden under. Ingen nye figurer. **Godkendt 17. dec. 2026** (Niels: "den er godkendt") efter én rettelse: vandet står som "+ ?" lige til højre for fedtstoffet som i et reaktionsskema og kommer hurtigt ("lige nu så snegler det ned i hjørnet") |
| 14 | `molarmasse` | 2 | let, **bygget 10. dec. 2026, venter på Niels**: præsentationen ud (Kemichael kun, når en hel fane er klaret), spørgsmålet "Hvad vejer 1 mol vand?" på fane 1, `body.stort` med ✓ Rigtigt, skala.js (det periodiske system var klemt ved 1229 x 552); ingen nye figurer. **Godkendt 12. dec. 2026** (Niels: "fint") |
| 15 | `stofmaengde` | 2 | let, **bygget 10. dec. 2026, venter på Niels**: præsentationen ud (Kemichael kun, når en hel fane er klaret), `body.stort` med ✓ Rigtigt, skala.js; fane 1 beholder handlingen "Læg 3 mol kobber på vægten." uden spørgsmål; ingen nye figurer. **Godkendt 12. dec. 2026** (Niels: "fint") |
| 16 | `aekvivalente_maengder` | 2 | let, **bygget 18. dec. 2026, venter på Niels**: præsentationen ud (Kemichael kun, når en hel fane er klaret, og ved agurkepåskeægget), `body.stort` med handlingen stort på egen linje og ✓ Rigtigt efter hvert trin og felt, skala.js. Ved pølsevognen følger kortets spørgsmål trinnet (den begrænsende faktor, antallet, overskuddet af hver ingrediens), og panelets rækker med overskud kommer først frem, når de bruges (før røbede de den begrænsende). Bogens ord fra C 5.4: "den begrænsende faktor", "tilovers", "ækvivalente med 2,0 mol O₂"; teorien har bogens definition. Brøker med vandret brøkstreg. Tavlens blokke og formler vokser på en stor skærm. Rettet: en løst opgave viste tomme søjler. **Niels' rettelser samme aften, venter på Niels**: felterne står på kortet, ét ad gangen (R1); tre ekstraopgaver på tavlen med den begrænsende faktor i kemi (bogens 4,0 mol H₂ + 3,0 mol O₂), låst til de tolv er løst (R14); otte ordrer i stedet for ti (de to uden fælde er taget ud); beholderne står under deres ting på opskriften med gul ramme og boblen "Klik", til eleven har lagt noget på brættet; ny agurkeskive og et fyldt agurkglas fra ChatGPT; "opgave" i stedet for "mål" på fane 2. **Godkendt 18. dec. 2026** (Niels: "Ja det er fint. Den er godtkendt"), med ekstraopgaverne låst og tre af dem |
| 17 | `ph_beregninger` | 2 | let, **bygget 18. dec. 2026, godkendt 19. dec. 2026**: præsentationen taget ud, stort spørgsmål og ✓ Rigtigt, svarfeltet på kortet, bogens skrivemåde (log₁₀, vands ionprodukt uden K og som brøk, c(HCl)), fane 3 starter med bogens tal (0,020 M HCl, 0,010 M NaOH, 0,050 M KOH), regnevejen på én række som bogens figur, intet pulserer, skalerer i 3 størrelser. Niels' svar samme aften ("Ja til begge, lav dem"): Ca(OH)₂ og Ba(OH)₂ bliver efter bogens flasker; bogens energidrik (0,0025 M, skrevet som i bogen) og danskvand (pH 4,30) er de første opgaver på fane 1 og 2, med nye ChatGPT-figurer. **Ombygget 19. dec. 2026** efter hans kommentar (figuren "indforstået", ønske om "en mere fri mode" og "en flot opskrivning på tavlen"): regnevejen er erstattet af en tavle, der skrives op som bogens eksempler, og bogens pH-skala; Trin for trin og Regn selv efter R33 (kontakten står i panelet, fordi kortet er væk i Regn selv; på fane 3 er de to første opgaver i trin); lommeregneren er uændret. Niels samme dag: "Det ser meget bedre ud"; efter hans to ønsker står spørgsmålet på sin egen linje på tavlen, og felterne er hvide med boblen "Skriv svaret her". **Godkendt 19. dec. 2026** (Niels: "Den er godkendt") |
| 19 | `spaendingsraekken` (T38) | 2 | let |
| 20 | `lightergas` (T34) | 2 | |
| 21 | `navngivning` (T40) | 2 | |
| 23 | `aminosyrer` (T42) | 2 | |
| 24 | `idealgasligningen` (T1) | 2, én fane løftet | |
| 25 | `ligevaegtsberegninger` (T3) | 2, fane 1 løftet | |
| 26 | `lambert_beer` (T4) | 2, fane 1 løftet | |
| 27 | `afstemning` (T5) | 2, fane 1 løftet | |
| 28 | `polaere_molekyler` (T8) | 2, fane 1 løftet | |
| 29 | `maengdeberegning` (T12) | 2, fane 1 løftet | |
| 30 | `natron` (T13) | 2, fane 1 og 2 løftet | |
| 31 | `atombygger` | 2 | |
| 32 | `elektronprikformler` | 2 | |
| 33 | `rumlig_opbygning` | 2 | |
| 34 | `forbraending` | 2 | |
| 35 | `addition_og_plastik` | 2 | |
| 36 | `umaettet_fedt` | 2 | |
| 37 | `betydende_cifre` | 2 | |
| 38 | `et_mol` | 2 | |
| 39 | `stofmaengdeberegning` | 2 | |
| 40 | `staaluld` | 2 | |
| 41 | `staerke_og_svage_syrer` | 2 | |
| 42 | `redoxreaktioner` | 2 | |
| 43 | `oxidationstal` | 2 | |
| 44 | `redoxafstemning` | 2 | |
| 45 | `kaliumpermanganat` | 2 | |
| 46 | `energiprofilen` | 2 | |
| 47 | `ligevaegtsloven` | 2 | |
| 48 | `rumfang_og_fortynding` | 2 | |
| 49 | `intermolekylaere_bindinger` | 2 | |
| 50 | `isomerjagten` | 2 | |
| 51 | `geometrisk_isomeri` | 2 | |
| 52 | `spejlbilledeisomeri` | 2 | |
| 53 | `organiske_navne` | 2 | |
| 54 | `estersyntese` | 2 | |
| 55 | `dnph_og_tollens` | 2 | fane 3 Ukendte stoffer rettet 10. dec. og godkendt 12. dec. 2026; resten mangler den lette gennemgang (panelet til højre) |
| 56 | `syntesemester` | 2 | |
| 57 | `spektroskopiopgaver` | 2 | |
| 58 | `syrestyrke` | 2 | |
| 59 | `ph_i_syrer_og_baser` | 2 | |
| 60 | `ringslutning` | 2 | |
| 62 | `proteiner` | 2 | |
| 63 | `tlc` | 2 | |
| særlig | `blandbarhed` | 2 | **i fryseren fra 10. dec. 2026** (ude af menuen, mappen urørt; Niels: "Måske kan vi lige tage den ud indtil videre.. kan man putte den i en fryser?"). **Særlig animation, kræver et større stykke arbejde** (Niels 10. dec. 2026, se "En legeanimation" under "Den lette gennemgang"). Den lette gennemgang 10. dec. 2026 gav kun de små rettelser: præsentationen ud (Kemichael kun ved påskeægget), spørgsmålet stort på egen linje, ✓ Rigtigt, bogens ord (tommelfingerreglen, ingen hydrogenbinding eller emulsion) og skala.js. Starten er fri leg som før med Start opgave 1. Det store arbejde: opgaverne skal være ting, eleven bygger og prøver i bassinet, ikke en quiz, og de skal være lette at fravælge (Niels: "Jeg synes stadig at quizzen er lidt invasive.. jeg ville måske gerne have at det var en, som man nemmere kunne fravælge") |

De seks spil og tegnebrættet har også præsentationen (`spil_iontetris`, `spil_jeopardy`, `spil_lykkehjul`, `spil_organiske_grupper`, `spil_pacman`, `tegnebraet`). De er uden for gennemgangen (se nederst), så spørg Niels, før den fjernes dér.

**Første generation i menuen**, som skal bygges som nye superanimationer eller lægges ind i en anden: `kemi-b-filer/katalyse_h2o2.html` (B1 Katalyse), `kemi-b-filer/indgreb_i_ligevaegte.html` (B2 Indgreb i ligevægte, overlapper `sb2.2`) og `kemi-b-filer/ligevaegt_simulation.html` (B2 Ligevægtssimulation). Niels satte dem i gen 3-køen 19. dec. 2026 sammen med `ligevaegt_intro`; de bygges som nye superanimationer (se `OPGAVE.md` i `~/NK_Undervisning/gen3/`).

**Uden for gennemgangen:** spillene, Byg figuren og Tegnebrættet (træning og spil, egen opskrift i deres README'er) og laboratorieforsøgene i den frosne `v2/superlab/`.
