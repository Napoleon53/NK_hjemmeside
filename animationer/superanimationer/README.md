# Superanimationer

Denne mappe indeholder superanimationer og kun dem, bortset fra `tegnebraet/`, et værktøj
til rapporter, der deler motor med `sc4.2`. En superanimation handler om
**ét begreb**. De virtuelle laboratorieforsøg, superlab-animationerne, handler om
**ét forsøg** og ligger ikke her. De gamle udgaver står i `../v2/superlab/` og
`../v2/superlab_ny/`, og nye bygges i `C:\NK_Undervisning\virtuelt_laboratorium\`.

Kravene til begge slags står i `../v2/README.md`. Den mappe er frosset, så denne
fil er superanimationernes egen udgave: alt, der gælder her, står her.

## De to slags

|  | Superanimation (her) | Superlab-animation (ikke her) |
|--|----------------------|-------------------------------|
| Handler om | ét begreb | ét forsøg |
| Eleven | bygger, skruer, forudsiger og spiller | udfører forsøget selv, trin for trin |
| Form | op til fire faner med hver sin vinkel på samme idé | én scene med en rigtig opstilling, normalt uden faner |
| Kode | selvstændig mappe med egen kerne | står på den fælles motor i `../v2/laboratoriet/` |
| Kemichael | er ikke med; højst et kort cameo. Hjælpen er en gul hintknap | fast bestanddel |

Begge er selvbærende: eleven kan bruge dem alene, uden at emnet er gennemgået på
tavlen først. Det er det, der gør dem super, ikke at de er store eller ligger i
deres egen mappe.

## Grænsen til laboratoriet

En superanimation **må gerne** perspektivere til noget eksperimentelt. Det sker
flere steder og er helt i orden:

* `polaere_molekyler` fane 3 er forsøget med vandstrålen, én fane ud af tre.
* `blandbarhed_inaktiv` hælder væsker i reagensglas og varmer en kolbe.
* `sc2.1_salt_i_vand` sætter bægerglasset på en varmeplade med termometer.
* `titreringssimulator` har en hel titreropstilling, man selv betjener.

Det afgørende er ikke, om der er glasudstyr på skærmen. Det afgørende er, hvad
animationen er bygget op om:

* **Superanimation:** begrebet styrer. Opstillingen er en model, eleven skruer på,
  og faner, opgaver og spil belyser den samme idé. Egen mappe, egen kerne.
* **Superlab-animation:** forsøget styrer. Eleven følger et forløb trin for trin,
  kan lave de fejl man kan lave i et rigtigt laboratorium, får uheld, oprydning og
  et resultat, der afhænger af udførelsen. Den bygges på den fælles motor.

Så `sb3.2` hører hjemme her, selv om fane 1 hedder Laboratoriet. Eleven arbejder
med titrerkurven som model gennem fire faner, ikke med ét forsøg fra ende til
anden. En animation, der derimod fører eleven gennem én laboratorieøvelse med
forløb, uheld og oprydning, hører ikke til i denne mappe.

## Udgangspunktet

En superanimation bliver til på en af to måder.

**1. Den forbedrer en eksisterende animation.** Så rummer den som udgangspunkt de
samme elementer som den gamle. Det, der er værd at tage med, tages med, og resten
bygges om. Den må gerne udvide, men udvidelsen skal være logisk sat op og tjene
det samme spørgsmål. Der er plads til at freestyle en smule, ikke til at skifte
emne. Hvad der er taget med, og hvad der er nyt, skrives i mappens egen README.

**2. Den bygges fra bunden**, fordi begrebet ikke havde en animation før. Det
gælder `ligevaegt_intro` og `titreringssimulator`.

Afløser den en gammel enkeltfil, flyttes den gamle til `arkiv/` med `_oldversion`
i navnet. Det sker først, når den nye kommer i menuen.

## Bestillingen, før der skrives kode

Erfaringen fra `blandbarhed_inaktiv`: en løs bestilling bliver til en for
stor animation. Den kom til at dække nabofilens forsøg, lånte superlabbens
flasker og uheld, og fik en fane om destillation, som er et andet emne. Skriv
derfor fem ting ned, før arbejdet går i gang.

1. **Pointen i én sætning.** For 3.4: "polariteten afgør, om der bliver ét lag
   eller to, og tætheden afgør kun rækkefølgen." Det, der ikke tjener sætningen,
   kommer ikke med.
2. **Hvad den afløser, og hvad der skal med.** Nævn de elementer fra den gamle,
   der virker, og det, den gamle gjorde godt rent visuelt.
3. **Naboerne, der ejer resten.** Fx: `sc3.3` ejer elektronegativitet og
   polaritet, og `c3.5` ejer forsøget med reagensglas. De røres ikke, og deres indhold kopieres ikke
   herind.
4. **Loftet, skrevet som tal.** Antal stoffer, antal faner og antal objekter på
   skærmen. En fane er en ny vinkel på den samme sætning, aldrig et nyt emne.
   Fire faner er et loft, ikke et mål: har begrebet to vinkler, er der to faner.
5. **Layoutet.** Er scenen stjernen i næsten hele billedet, som i den gamle 3.4,
   eller er det scene plus panel? Det afgøres før, ikke undervejs.

### Stop-listen

Er et af disse træk på vej ind, er det ved at blive en superlab-animation:
flasker man hælder med musen, et stativ med reagensglas, et affaldsglas, uheld
og oprydning, eller et forløb trin for trin. Stop, og spørg brugeren.

### Ved uklarhed

Er svaret på et spørgsmål uklart, så spørg igen med to konkrete muligheder, og
vælg den mindste af dem. Et uklart svar må aldrig blive til den store løsning.

### Udstyr tegnes som sprites først

Glasudstyr og flasker lægges som SVG i `sprites/` og vises for brugeren alene,
før de sættes i bevægelse. Mønster: `sc2.1_salt_i_vand`. Tegnes de i kode midt
inde i en simulation, opdages det sjuskede først til sidst.

## Oversigt

"I menuen" betyder, at animationspanelet linker til mappen. Fra 28. nov. 2026 står
hele menuen i `animationer/panel/menu.js`; samlingsfilerne nedenfor (`samling_c7.html`
osv.) er kun kapitlernes gamle adresser, der sender videre til panelet. En ny
animation kommer først i menuen, når brugeren siger til.

**Mapper og koder har ingen numre** (kemi C fra 4. dec. 2026, kemi C's kapitel 2 og hele kemi B fra
10. dec. 2026; Niels 4. dec.: ryd op i placeringen, "inden animationerne bliver alt for udbredte", og
10. dec.: "rydde op i nummereringen af animationerne. De må meget gerne følge kemibogens
kapitel-nummereringen"). Reglerne:

- En animations mappe hedder animationens navn uden nummer: `superanimationer/afstemning`,
  `superanimationer/reaktionshastighed`, `v2/superlab/knaldgas`, Byg figuren `byg_figuren_c1` til
  `byg_figuren_c8` og `byg_figuren_b1` til `byg_figuren_b8`, spillene `spil_<navn>` (`spil_pacman`). Nye
  animationer får en sådan mappe fra start. Mapperne omdøbes ikke igen.
- **Nummeret i panelet er bogens afsnit** (fra 10. dec. 2026): `nr: '2.4'` i `panel/menu.js`. Det er
  afsnittet, hvis emne animationen handler om, eller hvor bogens Prøv selv-linje står; spænder den over
  flere, det første. Flere animationer til samme afsnit har samme nummer. I hvert kapitel står
  animationerne om teori først i afsnittenes rækkefølge og derefter forsøgene, også i afsnittenes
  rækkefølge (Niels 10. dec. 2026: "generelt så er det animationer om teori før eksperimenter"), så
  forsøgenes numre kan gå tilbage (C5: 5.6 Idealgasligningen, så 5.5 Afbrænding ståluld). Forsøg er de
  laboratorieforsøg, der hedder "Forsøg:" eller ligger i `v2/superlab/`, og Afbrænding ståluld, Titrering
  af eddike, Thiosulfat og syre, Katalyse (H₂O₂) og Indgreb i ligevægte. Spil og Byg figuren i C har pladsen som nummer, Byg
  figuren i B `B1` osv. Før 10. dec. var nummeret pladsen i menuen.
- Koden i links (`data-emne`, `samling_alt.html?emne=`) er mappens navn. Bruges samme mappe i C og B,
  får B-linjen `_b` til sidst (`tegnebraet_b`, `spil_organiske_grupper_b`). Den korte adresse
  kemiformler.dk/a/<navn> er en side i `a/` (`lav_korte_links.js`), og Kopiér link giver den. Sider til
  gamle koder (`a/b5-1.html`) bliver liggende og sender til den gamle kode.
- Gamle koder (`c4.4`, `c7.staerke`, `spil.pacman`) sendes videre af `GAMMEL` i `panel/panel.js`. Gamle
  mappeadresser (`sc4.5_fedtstoffer/index.html#...`, også fra omnummereringerne i okt. og nov.) sendes
  videre af `404.html` (nummeret fjernes; `SAER` har de få, der også har skiftet sted).
- Nøglerne i browserens lager (`nk-sc5.10-rekord` osv.) er ikke ændret, så elevernes rekorder bliver.
  En ny animation bruger sit navn i nøglen (`nk-<navn>-...`).
- Valg 10. dec. 2026, hvor det ikke var oplagt (Niels godkendte resten): Forsøg: Cu+Br₂ 2.4 og sidst i C2
  ("Der indgår fældningsreaktioner deri"), Korrosion 8.2, men sidst i C8 ("det er lidt tematisk"),
  Tegnebræt 4.2 i C (Prøv selv i 4.2) og 4.7 i B (Overblik), Substitution i benzin 4.3 (emnet; øvelsen
  er 4.4), Organiske navne 4.2 (første
  navngivning i B4), Ligevægtsloven 2.1, Indgreb i ligevægte 2.4 (Prøv selv), Spektroskopiopgaver 5.3,
  pH i syrer og baser 6.3, Titrering af en svag syre 6.6.
- **Salt i vand har fået sin mappe** `salt_i_vand` 8. dec. 2026 (kode `salt_i_vand`, `c2.1` sendes videre).
- **Fældningsreaktioner har fået sin mappe** `faeldningsreaktioner` 10. dec. 2026 efter sin lette
  gennemgang samme aften (kode `faeldningsreaktioner`, `c2.4` sendes videre). Dermed har ingen mapper numre.
- Kemi B's koder `b<kapitel>.<plads>` (28. nov.-10. dec. 2026) og de tre enkeltfiler i `kemi-b-filer/`
  (`b1.3_katalyse_h2o2.html` osv., gamle adresser i `BFIL` i 404.html) er med i tabellen.

| Gammel mappe | Ny mappe | Gammel kode |
|:--|:--|:--|
| `sb1.1_reaktionshastighed` | `reaktionshastighed` | `b1.1` (10. dec. 2026) |
| `sb1.2_energiprofilen` | `energiprofilen` | `b1.2` (10. dec. 2026) |
| `sb1.4_thiosulfat` | `thiosulfat` | `b1.4` (10. dec. 2026) |
| `sb1.5_byg_figuren` | `byg_figuren_b1` | `b1.byg` (10. dec. 2026) |
| `sb2.0_ligevaegt_intro` | `ligevaegt_intro` |  (10. dec. 2026) |
| `sb2.1_ligevaegtsloven` | `ligevaegtsloven` | `b2.1` (10. dec. 2026) |
| `sb2.2_ikke_ligevaegt_og_indgreb` | `ikke_ligevaegt_og_indgreb` | `b2.2` (10. dec. 2026) |
| `sb2.4_ligevaegtsberegninger` | `ligevaegtsberegninger` | `b2.4` (10. dec. 2026) |
| `sb2.6_rumfang_og_fortynding` | `rumfang_og_fortynding` | `b2.7` (10. dec. 2026) |
| `sb2.9_byg_figuren` | `byg_figuren_b2` | `b2.byg` (10. dec. 2026) |
| `sb3.1_navngivning` | `navngivning` | `b3.1` (10. dec. 2026) |
| `sb3.2_intermolekylaere_bindinger` | `intermolekylaere_bindinger` | `b3.2` (10. dec. 2026) |
| `sb3.3_isomerjagten` | `isomerjagten` | `b3.3` (10. dec. 2026) |
| `sb3.4_geometrisk_isomeri` | `geometrisk_isomeri` | `b3.4` (10. dec. 2026) |
| `sb3.5_spejlbilledeisomeri` | `spejlbilledeisomeri` | `b3.5` (10. dec. 2026) |
| `sb3.6_byg_figuren` | `byg_figuren_b3` | `b3.byg` (10. dec. 2026) |
| `sb4.1_organiske_navne` | `organiske_navne` | `b4.1` (10. dec. 2026) |
| `sb4.2_estersyntese` | `estersyntese` | `b4.2` (10. dec. 2026) |
| `sb4.4_oxidation_af_alkoholer` | `oxidation_af_alkoholer` | `b4.4` (10. dec. 2026) |
| `sb4.5_organisk_syntese` | `organisk_syntese` | `b4.5` (10. dec. 2026) |
| `sb4.7_syntesemester` | `syntesemester` | `b4.8` (10. dec. 2026) |
| `sb4.9_salenvir` | `salenvir` |  (10. dec. 2026) |
| `sb4.10_byg_figuren` | `byg_figuren_b4` | `b4.byg` (10. dec. 2026) |
| `sb4.11_dnph_og_tollens` | `dnph_og_tollens` | `b4.3` (10. dec. 2026) |
| `sb5.1_absorptionsspektre` | `absorptionsspektre` | `b5.1` (10. dec. 2026) |
| `sb5.2_lambert_beer` | `lambert_beer` | `b5.2` (10. dec. 2026) |
| `sb5.3_spektrofotometri` | `spektrofotometri` | `b5.3` (10. dec. 2026) |
| `sb5.4_spektroskopiopgaver` | `spektroskopiopgaver` | `b5.4` (10. dec. 2026) |
| `sb5.6_byg_figuren` | `byg_figuren_b5` | `b5.byg` (10. dec. 2026) |
| `sb6.1_syrestyrke` | `syrestyrke` | `b6.1` (10. dec. 2026) |
| `sb6.2_titreringssimulator` | `titreringssimulator` | `b6.3` (10. dec. 2026) |
| `sb6.3_byg_figuren` | `byg_figuren_b6` | `b6.byg` (10. dec. 2026) |
| `sb6.5_ph_i_syrer_og_baser` | `ph_i_syrer_og_baser` | `b6.2` (10. dec. 2026) |
| `sb7.2_ringslutning` | `ringslutning` | `b7.1` (10. dec. 2026) |
| `sb7.3_polysaccharider` | `polysaccharider` | `b7.2` (10. dec. 2026) |
| `sb7.4_byg_figuren` | `byg_figuren_b7` | `b7.byg` (10. dec. 2026) |
| `sb7.7_aminosyrer` | `aminosyrer` | `b7.3` (10. dec. 2026) |
| `sb7.8_proteiner` | `proteiner` | `b7.4` (10. dec. 2026) |
| `sb8.4_log_p_og_log_d` | `log_p_og_log_d` | `b8.1` (10. dec. 2026) |
| `sb8.6_tlc` | `tlc` | `b8.2` (10. dec. 2026) |
| `sb8.7_byg_figuren` | `byg_figuren_b8` | `b8.byg` (10. dec. 2026) |
| `sc2.2_saltbygger` | `saltbygger` | `c2.2` (10. dec. 2026) |
| `sc2.3_kemikalielageret` | `kemikalielageret` | `c2.3` (10. dec. 2026) |
| `sc2.4_faeldningsreaktioner` | `faeldningsreaktioner` | `c2.4` (10. dec. 2026) |
| `sc2.7_byg_figuren` | `byg_figuren_c2` | `c2.byg` (10. dec. 2026) |
| `v2/superlab/sb2.4_jernthiocyanat` | `v2/superlab/jernthiocyanat` | `b2.5` (10. dec. 2026) |
| `v2/superlab/sc2.5_faeldning` | `v2/superlab/faeldning` | `c2.5` (10. dec. 2026) |
| `v2/superlab/sc2.6_kobber_dibrom` | `v2/superlab/kobber_dibrom` | `c2.6` (10. dec. 2026) |
| `v2/superlab/sc2.7_blyiodid` | `v2/superlab/blyiodid` | `b2.8` (før c2.7) (10. dec. 2026) |
| `kemi-b-filer/b1.3_katalyse_h2o2.html` | `kemi-b-filer/katalyse_h2o2.html` | `b1.3` (10. dec. 2026) |
| `kemi-b-filer/b2.2_indgreb_i_ligevaegte.html` | `kemi-b-filer/indgreb_i_ligevaegte.html` | `b2.3` (10. dec. 2026) |
| `kemi-b-filer/b2.5_ligevægt_simulation.html` | `kemi-b-filer/ligevaegt_simulation.html` | `b2.6` (10. dec. 2026) |
| `sc1.1_atombygger` | `atombygger` | `c1.1` |
| `sc1.2_grundstofudstilling` | `grundstofudstilling` | `c1.2` |
| `sc1.4_afstemning` | `afstemning` | `c1.4` |
| `sc1.5_byg_figuren` | `byg_figuren_c1` | `c1.byg` |
| `sc2.1_salt_i_vand` | `salt_i_vand` | `c2.1` (8. dec. 2026) |
| `sc3.1_elektronprikformler` | `elektronprikformler` | `c3.1` |
| `sc3.2_rumlig_opbygning` | `rumlig_opbygning` | `c3.2` |
| `sc3.3_polaere_molekyler` | `polaere_molekyler` | `c3.3` |
| `sc3.4_blandbarhed_inaktiv` | `blandbarhed_inaktiv` |  |
| `sc3.4_blandbarhed` | `blandbarhed` | `c3.4` |
| `sc3.5_vand_eller_heptan` | `vand_eller_heptan` | `c3.5` |
| `sc3.6_byg_figuren` | `byg_figuren_c3` | `c3.byg` |
| `sc4.1_kogepunkt` | `kogepunkt` | `c4.1` |
| `sc4.2_zigzagformler` | `zigzagformler` | `c4.2` |
| `sc4.3_forbraending` | `forbraending` | `c4.forbraending` |
| `sc4.4_addition_og_plastik` | `addition_og_plastik` | `c4.addition` |
| `sc4.5_fedtstoffer` | `fedtstoffer` | `c4.4` |
| `sc4.6_umaettet_fedt` | `umaettet_fedt` | `c4.5` |
| `sc4.7_alkoholer_og_syrer` | `alkoholer_og_syrer` | `c4.alkoholer` |
| `sc4.9_byg_figuren` | `byg_figuren_c4` | `c4.byg` |
| `sc5.1_molarmasse` | `molarmasse` | `c5.1` |
| `sc5.2_stofmaengde` | `stofmaengde` | `c5.2` |
| `sc5.3_et_mol` | `et_mol` | `c5.mol` |
| `sc5.4_stofmaengdeberegning` | `stofmaengdeberegning` | `c5.3` |
| `sc5.5_aekvivalente_maengder` | `aekvivalente_maengder` | `c5.4` |
| `sc5.6_maengdeberegning` | `maengdeberegning` | `c5.5` |
| `sc5.7_idealgasligningen` | `idealgasligningen` | `c5.6` |
| `sc5.8_natron` | `natron` | `c5.7` |
| `sc5.9_staaluld` | `staaluld` | `c5.8` |
| `sc5.10_lightergas` | `lightergas` | `c5.9` |
| `sc5.11_betydende_cifre` | `betydende_cifre` | `c5.10` |
| `sc5.12_kalk_i_muslingeskaller` | `kalk_i_muslingeskaller` |  |
| `sc5.13_byg_figuren` | `byg_figuren_c5` | `c5.byg` |
| `sc6.1_koncentration` | `koncentration` | `c6.1` |
| `sc6.2_formel_og_aktuel` | `formel_og_aktuel` | `c6.2` |
| `sc6.3_mohrtitrering` | `mohrtitrering` | `c6.3` |
| `sc6.4_byg_figuren` | `byg_figuren_c6` | `c6.byg` |
| `sc7.1_syrebasereaktioner` | `syrebasereaktioner` | `c7.1` |
| `sc7.2_ph_skalaen` | `ph_skalaen` | `c7.2` |
| `sc7.3_ph_beregninger` | `ph_beregninger` | `c7.3` |
| `sc7.4_titrering_eddike` | `titrering_eddike` | `c7.4` |
| `sc7.5_staerke_og_svage_syrer` | `staerke_og_svage_syrer` | `c7.staerke` |
| `sc7.6_byg_figuren` | `byg_figuren_c7` | `c7.byg` |
| `sc8.1_redoxreaktioner` | `redoxreaktioner` | `c8.redox` |
| `sc8.2_spaendingsraekken` | `spaendingsraekken` | `c8.1` |
| `sc8.3_oxidationstal` | `oxidationstal` | `c8.2` |
| `sc8.4_redoxafstemning` | `redoxafstemning` | `c8.3` |
| `sc8.5_kaliumpermanganat` | `kaliumpermanganat` | `c8.4` |
| `sc8.7_korrosion` | `korrosion` | `c8.6` |
| `sc8.8_byg_figuren` | `byg_figuren_c8` | `c8.byg` |
| `sc8.bonus_pyrit_inaktiv` | `pyrit_inaktiv` |  |
| `sc_spil1_pacman` | `spil_pacman` | `spil.pacman` |
| `sc_spil2_million` | `spil_million` | `spil.million` |
| `sc_spil3_jeopardy` | `spil_jeopardy` | `spil.jeopardy` |
| `sc_spil4_organiske_grupper` | `spil_organiske_grupper` | `spil.organiske` |
| `sc_spil5_syregalgen` | `spil_syregalgen` | `spil.hangman` |
| `sc_spil6_iontetris` | `spil_iontetris` | `spil.iontetris` |
| `sc_spil7_lykkehjul` | `spil_lykkehjul` | `spil.lykkehjul` |
| `sc_spil8_escaperoom` | `spil_escaperoom` | `spil.escaperoom` |
| `sc_spil9_kemikort` | `spil_kemikort` | `spil.kemikort` |
| `sc_spil10_kemihammer` | `spil_kemihammer` | `spil.kemihammer` |
| `sc_spil_bundfald` | `spil_bundfald` |  |
| `sc_spil_raindrops` | `spil_raindrops` |  |
| `v2/superlab/sc1.3_knaldgas` | `knaldgas` | `c1.3` |
| `v2/superlab/sc4.8_substitution` | `substitution` | `c4.6` |
| `v2/superlab/sc4.9_fedt_i_chips` | `fedt_i_chips` | `c4.7` |
| `v2/superlab/sc8.6_jern_i_staaluld` | `jern_i_staaluld` | `c8.5` |

**Kemi B-menuen blev omnummereret 9. okt. 2026** (brugerens valg, samme numre som kapitlerne
i Kemibogen B): B1 Kinetik, B2 Ligevægt, B3 Bindinger og isomeri, B4 Funktionelle grupper,
B5 Spektroskopi, B6 Syre/Base, B7 Fødevarer (før Kulhydrater) og senere B8 Medicin. Den
gamle samling "Organisk B" blev delt i to: den nye fil
`kemi-b-filer/samling_b_bindinger_isomeri.html` (B3: Intermolekylært, Geometrisk isomeri,
Spejlbilledeisomeri; fra 26. okt. 2026 superanimationerne sb4.4, sb4.6 og sb4.7; Navngivning sb3.1 fra 30. okt. og Isomerjagten sb3.3 fra 3. nov.) og `kemi-b-filer/samling_b4,5,6.html` (B4: Estersyntese, DNPH/Tollens,
Oxidation af alkohol, Organisk syntese, Tegnebræt, Organiske grupper; Organiske navne sb4.8 som nr. 1 fra 3. nov. 2026). Ingen filer eller
mapper er omdøbt.

**B-koderne fik kapitel og plads 28. nov. 2026** (afløst 10. dec. 2026: koden er nu mappens navn, se
"Mapper og koder har ingen numre"; brugeren 28. nov.: "ret gerne de andre links"
mens der er få brugere). Koden er `b<kapitel>.<plads i menuen>`, fx `b5.1` for
Absorptionsspektre (B5 nr. 1), og `data-emne` i hver animation følger med. Kommer en
animation ind midt i et kapitel, får den næste ledige nummer, så koderne ikke skal
flyttes igen. Gamle koder sendes videre af `GAMMEL` i `panel/panel.js`; undtaget er
`b2.2`-`b2.7`, `b3.1`, `b3.2`, `b3.5` og `b7.3`, der nu er andre animationers koder.

| Kapitel | Nye koder (gamle i parentes) |
|:--|:--|
| B1 Kinetik | `b1.1`-`b1.4` (uændret) |
| B2 Ligevægt | `b2.1`, `b2.2` (b2.indgreb), `b2.3` (b2.2), `b2.4` (b2.3), `b2.5` (b2.4), `b2.6` (b2.5), `b2.7` (b2.6), `b2.8` (b2.7, c2.7) |
| B3 Bindinger og isomeri | `b3.1` (navngivning), `b3.2` (b4), `b3.3` (isomerjagten), `b3.4` (b6geo), `b3.5` (b6spejl) |
| B4 Funktionelle grupper | `b4.1` (b5navne), `b4.2` (b5ester), `b4.3` (b5dnph), `b4.4` (b5oxid), `b4.5` (eb5), `b4.6` (tegnebraet), `b4.7` (b.spil.organiske), `b4.8` (Syntesemester, står som nr. 7) |
| B5 Spektroskopi | `b5.1` (b9.1), `b5.2` (b9.3), `b5.3` (b9.4, b9.2), `b5.4` (b9.5) |
| B6 Syre/Base | `b6.1` (b3.1), `b6.2` (b3.5), `b6.3` (b3.2) |
| B7 Fødevarer | `b7.1` (b7.10), `b7.2` (b7.3), `b7.3` (b7.7), `b7.4` (b7.8) |
| B8 Medicin | `b8.1` (b8.4), `b8.2` (b8.6) |
| Byg figuren | `b1.byg`-`b8.byg` (uændret) |

Panelet (`panel/panel.js`) finder koderne i `panel/menu.js`, og feedbacklisten bygges
derfra; listen på `animationer.html` følger de nye numre. En ny
superanimation til kemi B får nummer efter den nye menu (fx `sb5.x` til spektroskopi).
`sc_spil_lykkehjul/` og `sc_spil_kemikort/` har kun en `index.html`, der sender gamle
links til delte quizzer og kortsæt videre til de nye mapper.

| Mappe | I menuen | Note |
|-------|----------|------|
| `s_flowchart_opgaven` | ja | `samling_NV.html` øverst uden nummer (badge ?) som "Hjælp til selvhjælp" (28. sept. 2026, `?emne=hjaelp`); ny, 26. sept. 2026; ikke en superanimation om et begreb, men brugerens Word-flowchart "Kan du løse opgaven?" som studieværktøj med samme ramme: brikken går rundt på flowchartet, hvert Ja og Nej bliver tjekket med en sarkastisk udfordring, og et svar, eleven ikke kan stå inde for, sender brikken tilbage ad pilen; generel udgave uden fagligt indhold og uden Kemichael (brugerens ønske) |
| `reaktionshastighed` | ja | `samling_b1.html`; den gamle b1.1 ligger i `kemi-c-filer/arkiv/` |
| `energiprofilen` | ja | `samling_b1.html` som B1 knap 2 (`b1.2`) fra 27. nov. 2026; linket fra Kemibogen B1.3 og A2.1. Den gamle `kemi-b-filer/b1.2_energidiagram.html` bliver liggende, til bogen lægges ud igen, fordi den udgivne A2.1 linker direkte til den (dens linje til `til_panelet.js` sender besøget til panelet, som nu viser den nye). Afløser den gamle (B1 knap 2). Ny 24. nov. 2026 efter brugerens ja til bestillingen: to faner, Læs energiprofilen (NO₂ + CO → NO + CO₂ trin for trin, så den modsatte vej med samme bakke) og Temperaturen (thiosulfat og syre, Eₐ = 50 kJ/mol som i sb1.4, Maxwell-Boltzmann-kurven med en lup over Eₐ). Katalysatoren og skyderne fra den gamle er taget ud; katalyse hører til b1.3. Selvtest ALT OK (209). |
| `thiosulfat` | ja | `samling_b1.html` som b1.4 (26. sept. 2026); ny, sept. 2026, bygget fra bunden ud fra forsøget med thiosulfat og syre (krydset, koncentration, temperatur); eleven stopper selv uret og regner koncentrationerne ud |
| `byg_figuren_b1` | ja | `kemi-b-filer/samling_b_bygfiguren.html` som B1 "Kinetik" (`?emne=b1.byg`), B-panelets nye fane "byg" (1. nov. 2026); ny samme dag (brugeren: "Du må gerne lave en ny fane i kemi-b-animationspanel til 'byg figuren' til B-niveau. Start med at bygge animationen til b1"), Byg figuren til kapitel B1 efter opskriften i `byg_figuren_c1/README.md`: fem faner med 19 af de 21 fagord (B1.1 tangent, starthastighed, reaktionshastighed og gennemsnitshastighed på bogens grafer over bromat; B1.2 hastighedsudtrykket; B1.3 energiprofilen og exo/endo; B1.4 energifordelingen og søjlerne; B1.5 enzym, inhibitor og optimum). Samme dag tog brugeren sammenstødsmodel, energidiagrammet med katalysator og tommelfingerregel ud. Egen tegnehjælp i `js/kurver.js` med gule felter langs en linje; motoren er den samme som i sc1.5. Selvtest ALT OK (660). |
| `byg_figuren_b2` | ja | `kemi-b-filer/samling_b_bygfiguren.html` som B2 "Ligevægt" (`?emne=b2.byg`, 2. nov. 2026); ny samme dag (brugeren: "Kan du lave byg figuren til kemi B niveau, så den også findes i kapitel 2 og 3"), Byg figuren til kapitel B2 efter opskriften i `byg_figuren_c1/README.md`: fire faner (B2.1, B2.2, B2.4 og B2.7, de afsnit, der har fagord) med alle 21 fagord. Lavet om samme dag efter brugerens rettelser ("For mange figurer som man ikke bruger", "ligevægtsloven ... som et overbegreb", "Le Chateliers princip skal komme henover en boks", "plejer man ikke at angive opløselighed i g/100 mL"): B2.1 reaktionsskemaet med reversibel på dobbeltpilen, grafen med indstille sig på de krumme stykker og ligevægt på den vandrette del og et kort ind i gassen med dynamisk ligevægt (mod højre og mod venstre 5 gange pr. sekund); B2.2 en ramme ligevægtsloven om "ved ligevægt: Y = brøk = K" med reaktionsbrøk og ligevægtskonstant indeni og to kort med reaktionsskema, K = 10⁻⁵⁶ M⁻¹ og 10⁸² M⁻¹ og "ligevægten er [forskudt mod venstre/højre]"; B2.4 én graf over koncentrationerne, når dihydrogen pumpes ind i CO + H₂O ⇌ CO₂ + H₂ (indgreb på springet, forskudt på de krumme stykker bagefter) og i lag 2 bogens boks med Le Chateliers princip; B2.7 fældningen af PbI₂, opløselighedsligevægten, Kₒ som superberegning fra x i mol pr. liter til 0,0761 g pr. 100 mL og tre glas: umættet, mættet og overmættet. Egen tegnehjælp i `js/b2.js` og `js/kurver.js` fra sb1.5; motoren er den samme som i sc1.5. Selvtesten læser afsnittenes numre i `NK.AFSNIT`. Selvtest ALT OK (651). Samme aften anden runde: B2.2 har Y = brøken (på ethvert tidspunkt) ved siden af en ramme med ligevægtsloven om "ved ligevægt: Y = K", B2.4 har alle tre fagord i ét lag, og opløseligheden i B2.7 peger på 0,0761 g/100 mL efter bogens to trin. Selvtest ALT OK (645). |
| `byg_figuren_b3` | ja | `kemi-b-filer/samling_b_bygfiguren.html` som B3 "Bindinger og isomeri" (`?emne=b3.byg`, 2. nov. 2026); ny samme dag, Byg figuren til kapitel B3 efter opskriften i `byg_figuren_c1/README.md`: fire faner med 30 af de 31 fagord (B3.1 propan, propan-1-ol og propansyre med funktionel gruppe og stofklasse, ethansyre som strukturformel og zigzagformel og carbonylgruppen i propanon; B3.2 pentan, propanon og ethanol i tre striber og hydrofob og hydrofil på octan-1-ol; B3.3 isomeritræet med kæde-, stillings- og funktionsisomerer; B3.4 en ramme med titlen cis-trans-isomeri om to kort, cis- og trans-but-2-en og 1-brom-2-chlorprop-1-en med Z og E, og mælkesyrens to spejlbilledformer med prioritet, R og S). Brugerens rettelser samme dag: R er taget ud ("R er et underligt fagord.. og det passer ikke rigtig ind her"), og Z og E står på deres eget kort i stedet for som par med cis og trans ("cis og trans bliver lidt præsenteret som synonymer for Z og E.. men det er jo ikke tilfældet"). Egen tegnehjælp i `js/org.js` fra sc4.9, udvidet; motoren er den samme som i sc1.5. Selvtest ALT OK (1054). |
| `byg_figuren_b4` | ja | `kemi-b-filer/samling_b_bygfiguren.html` som B4 "Funktionelle grupper" (`?emne=b4.byg`, 2. nov. 2026); ny samme dag (brugeren: "Super du må gerne gå i gang med b4 nu"), Byg figuren til kapitel B4 efter opskriften i `byg_figuren_c1/README.md`: syv faner med 46 af de 47 fagord (makromolekyle taget ud, fordi polymer eller protein også passer, hvor det kunne sidde). B4.1 fem reaktionskort (substitution, addition, elimination, benzen og polyaddition af ethen); B4.2 primær, sekundær og tertiær alkohol, phenol og gæring; B4.3 propanal og propanon og reagensglas med DNPH og Tollens' test; B4.4 fire carboxylsyrer, ethansyre som svag syre og natriumstearat som sæbe; B4.5 esterdannelse, en ramme hydrolyse om sur hydrolyse og forsæbning og udbytteprocenten som superberegning; B4.6 tre aminer, glycin til dipeptid, ammoniak som svag base og aminosyrer til protein; B4.7 oxidation og reduktion mellem propan-2-ol og propanon og en syntese i tre trin. Egen tegnehjælp i `js/org.js` fra sb3.5, udvidet; motoren er den samme som i sc1.5. Mappenavnet er 4.10, fordi sb4.4 til sb4.9 er optaget. Selvtest ALT OK (1573). |
| `estersyntese` | ja | `kemi-b-filer/samling_b4,5,6.html` som nr. 2 "Estersyntese" (koden `b5ester`) fra 13. nov. 2026; den gamle `kemi-b-filer/b5.2_eksperiment_estersyntese.html` bliver liggende, fordi Kemibogen B4.5 og slidesene linker til den; ny, 12. nov. 2026 (brugeren: "Kan du lave B4, knap 2: Estersyntese til en superanimation. Der må gerne indgå navngivning.. og især forudsige hvordan esteren ser ud"), afløser `kemi-b-filer/b5.2_eksperiment_estersyntese.html` (B4 knap 2, `b5ester`), når brugeren siger til. Afsnit B4.5 Estere. Tre faner (brugerens valg): Kondensationen (klik på de atomer, der bliver til vand, se reaktionen, giv esteren navn), Forudsig esteren (tegn esteren på molekylemotorens tavle ud fra syren og alkoholen og giv den navn; de svære baglæns) og Rens esteren (skilletragten med vask med vand og natriumcarbonat, den gamles indhold). Ingen Kemichael, papirkortet fra start. Selvtest ALT OK (176) |
| `dnph_og_tollens` | ja | `samling_b4,5,6.html` som nr. 3 "DNPH og Tollens' test" med koden `b5dnph` (12. nov. 2026, brugerens ja; den gamle b5.1 bliver liggende, til den byggede bog linker hertil); ny, 7. nov. 2026 (brugeren: "Kan du ikke lave DNPH og tollens animationen om til en superanimation?"), afløser `kemi-b-filer/b5.1_eksperiment_dnph_tollens.html` (B4 knap 3, `b5dnph`), når brugeren siger til. Tre faner (brugerens valg): Hvad viser testene? (ti stoffer, forudsig DNPH og Tollens' test ud fra formlen, glassene viser resultatet), Reaktionerne (DNPH som kondensation, hvor eleven klikker på de atomer, der bliver til vand, og Tollens' reaktion afstemt i bogens trin) og Ukendte stoffer efter brugerens journal 25 (seks flasker, rutediagrammet fra bogen, husholdningssprit med lidt butanon og mandelessens, der ikke er bevist at være benzaldehyd). Papirkortet fra start, ingen Kemichael. Nummeret er 4.11, fordi sb4.3 til sb4.10 er optaget. Selvtest ALT OK (128). 15. dec. 2026 (brugeren): fane 3 taget ud, fane 1 med ét klik fra opgave 4, fane 2 åben fra start, Tollens' afstemning med valget selv eller trin for trin, stregformler og en tringuide i panelet; se mappens README. Selvtest ALT OK (150). |
| `byg_figuren_b5` | ja | `kemi-b-filer/samling_b_bygfiguren.html` som B5 "Spektroskopi" (`?emne=b5.byg`, 3. nov. 2026); ny samme dag (brugeren: "Du må gerne bygge B5 i byg figuren"), Byg figuren til kapitel B5 efter opskriften i `byg_figuren_c1/README.md`: fire faner med alle 23 fagord (chromofor gruppe kom til samme dag) og blindprøve igen i B5.4. B5.1 bølgerne, det synlige lys, hvidt lys gennem en rød opløsning og farvecirklen med permanganat; B5.2 spektrofotometeret, blindprøven, spektret for E129, kæder med 2 til 11 konjugerede dobbeltbindinger og lycopen med chromoforen og en chromofor gruppe; B5.3 tre kuvetter med permanganat og en ret linje gennem (0, 0), smal og bred kuvette og kortet Lambert-Beers lov med ε; B5.4 stamopløsningen, standarderne, standardkurven og det lineære område. Egen tegnehjælp i `js/b5.js` efter bogens `sf_b5_...`; motoren er den samme som i sc1.5. Selvtest ALT OK (730). Motoren fik `tilpasFigur` samme dag (figuren rykker ned under et højt kort i den svære udgave), kopieret til alle Byg figuren-mapperne. Fra 10. nov. 2026 tre faner som bogens nye B5.1 til B5.3 (22 fagord, chromofor taget ud): konjugeringen er flyttet til B5.1 ved siden af farvecirklen (lycopen taget ud, chromofor gruppe på én C=C i kæden med 11), den gamle spektre- og lambert-fane er én fane B5.2 i fire lag (`fig_absorbans.js`), og standardkurven er B5.3. Selvtest ALT OK (716). |
| `byg_figuren_b6` | ja | `kemi-b-filer/samling_b_bygfiguren.html` som B6 "Syrer og baser" (`?emne=b6.byg`, 10. nov. 2026); Byg figuren til kapitel B6 efter opskriften i `byg_figuren_c1/README.md`, lavet 10. nov. 2026 (brugeren: "Kan du lave 'byg figuren' til de resterende kapitler i kemibogen B?") samtidig med de to andre B-kapitler. Seks faner (B6.1, 6.2, 6.3, 6.4, 6.7 og 6.8, de afsnit, der har fagord) med alle 31 fagord; korresponderende syre-basepar og syrestyrkeeksponent står to steder. Egen tegnehjælp i `js/b6.js`. Nummeret er 6.3 efter de to animationer i B6-menuen. Motoren er den samme som i sc1.5. Selvtest ALT OK (994). Brugeren har ikke set den endnu. |
| `byg_figuren_b7` | ja | `kemi-b-filer/samling_b_bygfiguren.html` som B7 "Fødevarer" (`?emne=b7.byg`, 10. nov. 2026); Byg figuren til kapitel B7 efter opskriften i `byg_figuren_c1/README.md`, lavet 10. nov. 2026 (brugeren: "Kan du lave 'byg figuren' til de resterende kapitler i kemibogen B?") samtidig med de to andre B-kapitler. Otte faner med alle 64 fagord (galactose taget ud som fagord samme dag), lavet i to halvdele (B7.1-B7.4 kulhydrater med `js/kulhydrat.js`, B7.5-B7.8 fedt, aminosyrer og proteiner med `js/fedt_protein.js`) og lagt sammen samme dag; kondensation fra B4.5 igen. Nummeret er 7.4, fordi sb7.2 og sb7.3 er optaget. Motoren er den samme som i sc1.5. Selvtest ALT OK (2110). Brugeren har ikke set den endnu. |
| `byg_figuren_b8` | ja | `kemi-b-filer/samling_b_bygfiguren.html` som B8 "Medicin" (`?emne=b8.byg`, 10. nov. 2026); Byg figuren til kapitel B8 efter opskriften i `byg_figuren_c1/README.md`, lavet 10. nov. 2026 (brugeren: "Kan du lave 'byg figuren' til de resterende kapitler i kemibogen B?") samtidig med de to andre B-kapitler. Syv faner med alle 38 fagord; par for tyndtlagschromatografi/TLC og mobil fase/løbevæske, og ord fra B3, B4 og B5 igen (B8.7 har kun to egne fagord). Egen tegnehjælp i `js/b8.js`. Nummeret er 8.7 efter tlc. Motoren er den samme som i sc1.5. Selvtest ALT OK (1318). Brugeren har ikke set den endnu. |
| `ligevaegt_intro` | nej | den første superanimation, bygget fra bunden; var i `samling_b2.html` som b2.0 fra 26. sept. 2026 og blev taget ud igen 2. okt. 2026, fordi den stadig er i beta (brugerens valg) |
| `ligevaegtsloven` | ja | `samling_b2.html` som nr. 1 med koden `b2.1` (3. nov. 2026, brugeren: "placere alle de superanimationer der til kemi B ind i animationspanelet"; den gamle i `kemi-c-filer/arkiv/`); ny, 2. okt. 2026, afløser b2.1 "Ligevægtsloven" i to faner: Brøken (de ti gamle reaktioner og jernthiocyanat og blyiodid; skemaet på en tavle, eleven trækker stoffer, tegn og eksponenter fra en bakke op i tælleren og ned i nævneren, en besked til hver typisk fejl, og når brøken er rigtig, bliver skemaet farvet som brøken, og det, der ikke er med, streges ud) og Find fejlen (tolv tavler, hvor en elev har skrevet brøken med én typisk fejl eller ingen; hver del kan klikkes); quizzen med de fem spørgsmål og teorien fra den gamle bag knapper i toplinjen; uden Kemichael, hjælpen i statuslinjen med hint i tre trin som `afstemning`; et klik på ⇌ er et påskeæg |
| `ligevaegtsberegninger` | ja | `samling_b2.html` som nr. 4 med koden `b2.3` (3. nov. 2026; den gamle i `kemi-c-filer/arkiv/`); ny, 2. okt. 2026, afløser `kemi-b-filer/b2.3_ligevaegtsberegninger.html` (B2 knap 3) i tre faner: Beholderen (ny, den pædagogiske fane brugeren bad om: molekyler i en lukket beholder og en skyder for x, skemaet med tal, der følger skyderen, og Y som funktion af x mod K; otte mål på tre reaktioner: find ligevægten, skriv rækkerne med x, koefficienten 2, hvor langt x kan komme, og når CAS løser Y = K, zoomer grafen ud, så begge løsninger ses, og det grå område, hvor en koncentration er negativ; eleven klikker på den, der ikke kan bruges), Uden x (den gamles niveau 1: Kc ud fra stofmængder og en ukendt koncentration med CAS) og Med x (niveau 2 og 3 i Let, Middel og Svær: ligevægtsloven i felter, x defineres i en sætning med fire bokse, skemaet række for række og ligningen med elevens egne udtryk i stedet for multiple choice, CAS i stedet for løsningsformlen, og hver løsning prøves i skemaet; et Forkast kræver et klik på den koncentration, der bliver negativ); de 13 opgaver med den gamles tal og facit; hele besvarelsen og kurven fra start til ligevægt i panelet; uden Kemichael og uden statuslinje nederst (brugerens ønske 9. okt. 2026: "byg hellere tekstboksen ind, så den er naturligt mere synlig"): tekstboksen med næste skridt, fejl, hint, ros og den gule hintknap står på fane 1 i en kasse øverst sammen med målet og på fane 2 og 3 øverst i den del af tavlen, eleven er ved, og svaret med knappen Næste opgave står i en grøn boks nederst på tavlen; opgavens tal (rækken Oplyst) kommer først frem, når ligevægtsloven er skrevet rigtigt, og beregningerne af koncentrationerne står på hver sin linje med lighedstegnene under hinanden og etiketten Koncentrationerne ved ligevægt (samme dag); hinttrappen er som i `afstemning`; låget på beholderen er et påskeæg |
| `ikke_ligevaegt_og_indgreb` | ja | `samling_b2.html` som nr. 2 med koden `b2.indgreb` (22. okt. 2026, brugerens ja; de næste knapper rykkede et nummer, koderne er uændrede); ny, 22. okt. 2026, bygget fra bunden til afsnit B2.4 i Kemibogen B (brugerens ønske: oxygen i blodet "bedre egner sig til en animation", "mere i tråd med 2.4-opgaverne", "både en kvalitativ og kvantitativ del"). 30. nov. 2026 bygget om til svage elever (brugeren: "en lidt lettere animation", "gøre dem nemmere for en svag elev.. Begræns gerne grafikken"). Fire faner på et lyst ark med trin og en forklaring, der vokser linje for linje: Modvirk indgrebet (molekyler i søjler, orange og blå pile, uden *Y* og *K*), Dioxygen i blodet (samme form), Y og K (brøken og en tallinje uden beregning) og Regn på Y (tallene klikkes ind ét ad gangen). Ingen Kemichael, intet panel. Selvtest ALT OK (190). 3.-4. dec. 2026 (T26 og T26b) bygget om på `faelles/opgavemotor.js` med nye ChatGPT-figurer (R27), 15 opgaver på samme fire faner; den blå "modvirker"-pil vokser med hvert klik, og "Klik igen" er tydeligt. Niels 4. dec.: "god og færdig"; fane 1 må være komisk nem (undervisning), de øvrige faner er træning. Selvtest ALT OK (146); se mappens README |
| `rumfang_og_fortynding` | ja | `samling_b2.html` som nr. 7 med koden `b2.6` (20. nov. 2026, brugeren: "du må gerne sætte den i menuen"; den gamle i `kemi-c-filer/arkiv/b2.6_volumenændring_oldversion.html`); ny, 20. nov. 2026, afløser `kemi-b-filer/b2.6_volumenændring.html`; til afsnit B2.4 i Kemibogen B, der fra samme dag viser rumfang med fortynding af Co²⁺(aq) + 4 Cl⁻(aq) ⇌ CoCl₄²⁻(aq) (figur B2.10 og regnefiguren B2.11). Tre faner: Stemplet (N₂O₄ ⇌ 2 NO₂ i en cylinder med stempel fra den gamle, gassen brun efter [NO₂], pres ned og træk op, molekyler eller dansere, panelet før, lige efter og nu), Fortynding (bogens 2 CoCl₄²⁻, 1 Co²⁺ og 10 Cl⁻ i et måleglas; vand til 50 og 100 mL, farven fra blå over violet til lyserød, de nye ioner med grøn ring) og Regn på Y (seks reaktioner, gasser og opløsninger: vælg faktoren, sæt den på hver koncentration i brøken, find Y og retningen). Scenekortet, Indsend svar, låsen og den gule hintknap fra `sb2.2`; ingen Kemichael. Samme dag stilladset efter brugerens ønske ("tænker lidt byg figuren ind over"): reaktionsbrøken først, så faktorerne, tallinjen og retningen ét trin ad gangen, forsøget og til sidst farveskiftet; spørgsmålet på sin egen linje; danserne taler som i den gamle. Selvtest ALT OK (85) |
| `navngivning` | ja | `kemi-b-filer/samling_b_bindinger_isomeri.html` som nr. 1 "Navngivning" i B3 med koden `navngivning` (30. okt. 2026, brugerens ønske; de tre andre rykkede ét nummer ned, så menuen følger bogen); ny, 20. okt. 2026, bygget til afsnit B3.1 i Kemibogen B (brugerens ønske: "en animation med tegnebrættet, som kan træne navngivning bredt med hele kemi C pensum inklusiv alkoholer og carboxylsyrer"). Nummeret er efter den nye menu (B3 Bindinger og isomeri), ikke den gamle B3, som `sb3.2` hører til. To faner: Tegn molekylet (navnet delt i forled, stamme og endelse som i bogens figur; eleven tegner på molekylemotorens tavle med Kæde, = Binding, −OH, =O, −COOH, −Cl, −Br og Ring; navnet på det tegnede står under tegningen som på tegnebrættet, og kortet siger, hvilken del af navnet der ikke passer) og Skriv navnet (eleven skriver navnet i et felt på kortet; tavlen tegner elevens navn i kassen Dit navn tegnet ved siden af formlen, og kortet forklarer fejlen: andet stof, den anden ende, ikke den længste kæde, alfabetisk rækkefølge, di og tri, bindestreger; hintene er bogens fire trin og gør det gule i formlen). Seks kontakter (alkan, alken, alkyn, halogenalkan, alkohol, carboxylsyre; alle slået til fra start, `?med=alkohol,syre` til B3.1), 89 stoffer. Uden Kemichael, scenekortet og fane.js fra `sb4.8`. Motoren er ikke ændret. Selvtest ALT OK (154). |
| `isomerjagten` | ja | `kemi-b-filer/samling_b_bindinger_isomeri.html` som nr. 3 "Isomerjagten" i B3 med koden `isomerjagten` (3. nov. 2026, brugerens ønske: "den nye tegneopgave fra B-niveau" skal i animationspanelet; nr. 3, fordi B3.3 Strukturisomeri kommer før B3.4 Stereoisomeri i bogen); ny, 26. okt. 2026, bygget fra bunden til afsnit B3.3 Strukturisomeri i Kemibogen B (brugerens valg blandt tre forslag: "Ja isomerijagten lyder fint. Lav den"). Én fane med otte jagter fra let til mester: C₅H₁₂, C₂H₆O, C₃H₈O, C₄H₁₀O (opgave B3.3.8), alkoholerne med C₅H₁₂O, C₆H₁₄, alkenerne med C₅H₁₀ og Mesterjagten med alle fjorten stoffer med C₅H₁₂O; den gule ramme på kortet viser formlen stort med antallet af atomer (brugerens ønske samme dag). Eleven tegner isomererne én ad gangen på molekylemotorens tavle (Kæde, −OH og C → O, i alkenjagten = Binding) og trykker Indsend svar; det samme stof tegnet igen bliver genkendt, og nye isomerer kommer på en hylde i panelet. Efter en ny isomer spørger kortet, hvilken slags isomerer den og en fra hylden er (kæde, stilling, funktion), og til sidst sættes isomererne i rækkefølge efter kogepunkt, eller den med det højeste findes. Medalje til sidst. Uden Kemichael; scenekortet fra `sb3.1`, Indsend svar og konfetti fra `sb4.4`. Motoren er ikke ændret. Selvtest ALT OK (127). |
| `syrestyrke` | ja, B6 nr. 1 | `kemi-b-filer/samling_b3.html` som nr. 1 (`?emne=b3.1`, 12. nov. 2026, brugeren: "Den må gerne komme i menuen.. den er bedre!"), med linjen til `til_panelet.js`; afløser `kemi-b-filer/b3.1_pKs_Ks_miniopgaver.html`, som bliver liggende, til den byggede bog linker hertil (dens link sender videre til panelet). Ny, 12. nov. 2026 (brugeren: "Kan du ikke lave pKs og Ks til en superanimation, som er mere spændende at tilgå?"). Afsnit B6.3 Syrestyrke. Tre faner (brugerens valg): Syreskalaen (bogens skala med Kₛ-skalaen over pKₛ-skalaen; fem flasker trækkes op på skalaen, og en lup med 100 partikler i 0,10 M følger markørens Kₛ; til sidst faktoren 10), Regn på syren (den gamle træner i fire trin på tavlen med bogens elleve syrer, skiftevis fra Kₛ til pKₛ og fra pKₛ til Kₛ) og Den ukendte syre (mål pH i tre flasker, regn Kₛ i bogens fire trin og pKₛ, og find syren på hylden; flaske A også omdannelsesgraden). Rettet 12. nov. efter brugerens dom ("overordnet godt"): reaktionsskemaet S + H₂O ⇌ B + H₃O⁺ øverst på tavlen i fane 3, hvor [H₃O⁺], [B] og [S] kommer frem under stofferne, når de er regnet. Papirkortet fra start, ingen Kemichael. Selvtest ALT OK (49). |
| `titreringssimulator` | ja | `samling_b3.html` |
| `ph_i_syrer_og_baser` | ja | `kemi-b-filer/samling_b3.html` som nr. 2 i B6 (koden `b3.5`) fra 13. nov. 2026; Titreringssimulatoren er nr. 3; mapperne er ikke omdøbt; ny, 12. nov. 2026 (brugeren: "Lav gerne følgende animation: Afsnit B6.5 pH i syrer (og B6.6 pH i baser) ... Et skema med start, ændring og ligevægt, som fyldes ud trin for trin, mens luppen viser syren. Eleven vælger selv fremgangsmåde ud fra pKₛ (stærk, svag eller middelstærk). En ekstra fane har baser og salte med pOH"), bygget på sb6.1's grundstel. Afsnit B6.5 og B6.6 i Kemibogen B. Tre faner: Skemaet (tre middelstærke syrer, først bogens 0,0100 M methansyre: rækkerne Start, Ændring og Ligevægt skrives i felter og står straks i skemaet under reaktionen, Kₛ-brøken, CAS og den negative løsning forkastes, pH; luppen med 100 molekyler, hvor hydronerne hopper over på vand, når rækken Ændring er rigtig), Vælg vejen (seks syrer på bogens pKₛ-skala: stærk, ligningen eller genvejen; luppen åbner, når vejen er valgt) og Baser og salte (natriumhydroxid, calciumhydroxid, ammoniak og natriumethanoat ad bogens regnevej over [OH⁻] og pOH, pK_b = 14,00 − pKₛ, pH-skalaen fra −1 til 15, som viser pOH skrevet som pH). Fælles trinmotor i `js/trin.js`. Papirkortet fra start, ingen Kemichael. Selvtest ALT OK (39). Brugeren har ikke set den endnu. |
| `oxidation_af_alkoholer` | ja | `samling_b4,5,6.html` som nr. 4 "Oxidation af alkoholer" med koden `b5oxid` (3. nov. 2026); den gamle `kemi-b-filer/b5.3_oxidation_alkohol_til_syre.html` bliver liggende, fordi den byggede bog på kemibogen.dk linker til den (bogens kilde linker nu til sb4.3); ny, 3. nov. 2026, afløser `kemi-b-filer/b5.3_oxidation_alkohol_til_syre.html` (B4 knap 4, `b5oxid`; brugeren: "Lav gerne oxidation af alkoholer"). Tre faner: Oxidationstallet (ethanol → ethanal → ethansyre, propan-2-ol → propanon og 2-methylpropan-2-ol som strukturformler med alle H; eleven finder oxidationstallet for carbonatomet med OH-gruppen og trykker Oxidér; trappen fra +III til −III og elektronparrene fra den gamle), Hvad dannes? (ti alkoholer: typen og så produktet blandt fire formler; mild oxidation med dichromat, kraftig med permanganat; glasset skifter farve) og Ukendte alkoholer (Basiskemi B Xperiment 24, "fra molekyle til glas": glassene står øverst hele tiden, MnO₂ falder til bunds og mest hos den primære, pH 7, 8 og 10; så én alkohol ad gangen gennem felterne Molekylet, Reaktionen (afstemt i C-bogens fem trin som i sc8.4/sc8.5) og Forventet, og kortet glider op i det glas, der passer). Modellen regner oxidationstallet af elektronegativiteten og produktet af molekylet; motoren navngiver. Uden Kemichael, med scenekortet og Indsend svar fra `sb3.3`. Motoren er ikke ændret. Selvtest ALT OK (112). 5. dec. 2026 (T27) bygget om på `faelles/opgavemotor.js` med nye ChatGPT-figurer (R27): Oxidationstallet (ethanol, ethanal og ethansyre side om side på et ark, kun valg og et klik på pilen), Hvad dannes? (bogens oversigt række for række, kaliumpermanganat i sur opløsning dryppes i et reagensglas; indtil 9. dec. 2026 dichromat, som brugeren tog ud af B-bogen og dens animationer, fordi man ikke må lave øvelser med det) og Ukendte alkoholer (øvelse B4.2 med permanganat, varmebad og indikatorpapir, navnene trækkes hen på glassene, skemaet for propan-2-ol afstemmes i C-bogens trin) og fra T28c en fane 4 Highscore (Sortér alkoholerne på tid). Selvtest ALT OK (190); se mappens README |
| `intermolekylaere_bindinger` | ja | `kemi-b-filer/samling_b_bindinger_isomeri.html` som nr. 2 "Intermolekylært" i B3 (nr. 1 fra 26. okt. 2026, nr. 2 fra 30. okt., brugerens ønske; den gamle ligger i `kemi-c-filer/arkiv/b4.1_intermolekylaert_ethanol_oldversion.html`); ny, 2. okt. 2026, afløser `kemi-b-filer/b4.1_intermolekylaert_ethanol.html` (fra 9. okt. 2026 B3 knap 1, før B4 knap 4; af brugeren kaldt sb4.1) i tre faner: Ethanol (den gamle lup med røde hydrogenbindinger og grå London-kræfter, nu med temperaturkammer, glas med ballon og termometer; fire mål: kog ethanol, hvad brydes, find det H, der kan danne hydrogenbindinger, og et gæt før kontakten slår hydrogenbindingerne fra, så ethanol koger ved −42 °C som propan), Sammenlign (brugerens opgave med tabellerne: fem par i hver sin lup, gæt, varm op og svar på hvorfor; kogepunkterne på en graf mod molarmassen) og Rangér (12 opgaver med kort, der trækkes i rækkefølge efter kogepunkt; forklaring af det første forkerte par ud fra OH, kæde og form); tilstanden følger tabellen som i `sc4.1`, bindingerne dannes af en lille fysik; uden Kemichael; 24. okt. 2026 ombygget: al tekst på kortet øverst i midten som `sc7.5`, Indsend svar overalt (termometeret løser intet af sig selv, kogepunkter findes og sendes ind, "vælg alle, der passer"), stjerne kun i første forsøg, tælleren af bindinger afløst af en forklaring af stregerne; Rangér samme dag udvidet til 33 stoffer og 30 opgaver i seks niveauer (også ethere, forgrenede isomerer og "lang kæde slår OH" i Mester) med konfetti pr. niveau og en sejrsskærm med medalje; Sammenlign skåret ned til tre par, der leder over i Rangér, og grafen gjort mindre forvirrende; termometerets kugle er et påskeæg |
| `organisk_syntese` | ja | `kemi-b-filer/samling_b4,5,6.html` som nr. 4 "Organisk syntese" i B4 Funktionelle grupper (nr. 5 indtil omnummereringen 9. okt. 2026; i menuen fra 2. okt. 2026, brugerens ønske: direkte på hjemmesiden); ny, 2. okt. 2026, afløser `Eb5_breakingbad.html` ("Sælg kemikalier"); bygget om 9. okt. 2026 til ét spil på én fane (brugerens ønske efter første test: mere spændende design, en butik, der ligner en butik, mindre tavle og plads til flere spil-elementer): eleven starter med 300 kr., køber stofferne i butikken (reoler, kurv, dagens tilbud, butansyre udsolgt), lægger to flasker fra lageret i kolben, tænder for svovlsyre og varme, og tavlen viser med strukturformler, at syrens OH og alkoholens H bliver til vand, med navnet i alkoholens og syrens farve; ordren giver kun stoffets navn, de ti første kommer i fast rækkefølge fra let til svær, og syren, butikken ikke har, laves ved oxidation af en primær alkohol via aldehydet (propan-2-ol giver propanon); serien giver 10 % oveni pr. levering i træk, børsen skifter hvert 30. sekund, esterkortet (7 alkoholer × 7 syrer og tre særlige stoffer) giver 50 kr. for hvert nyt stof og viser kun det, eleven har lavet, titlerne følger det tjente (lærling til fabrikschef ved 5000 kr.) og giver adgang til udstyr (kundekort, reklameskilt, vandudskiller); kemien er regler, ikke opskrifter, og molekylemotoren i `../molekylemotor/` navngiver produkterne; uden Kemichael, hjælpen i statuslinjen med hint i tre trin som `afstemning`; diethylether af ethanol og CO₂ af methansyre er påskeæg; den gamle ligger i `kemi-c-filer/arkiv/Eb5_breakingbad_oldversion.html` |
| `geometrisk_isomeri` | ja | `kemi-b-filer/samling_b_bindinger_isomeri.html` som nr. 3 "Geometrisk isomeri" i B3 (nr. 2 fra 26. okt. 2026, nr. 3 fra 30. okt., brugerens ønske; den gamle ligger i `kemi-c-filer/arkiv/b6.1_geometrisk_isomeri_oldversion.html`); ny, 2. okt. 2026, afløser `kemi-b-filer/b6.1_geometrisk_isomeri.html` (fra 9. okt. 2026 B3 knap 2, før B4 knap 6) i tre faner: Dobbeltbindingen (kuglemodel: butan drejer frit, but-2-en fjedrer tilbage, cis- og trans-1,2-dichlorethen med kogepunkter, og byt og vend med et omrids for propen, but-2-en og 2-methylbut-2-en), Prioriteten (strukturformlen som i bogen; otte molekyler, hvor eleven finder vinderen på hvert C-atom og vælger E, Z eller Ingen, og fire byg selv) og E eller Z? (den gamles spil med de samme point, bonusser og rang, nu med forklaring efter hvert svar og fælder); næste atom regnes rigtigt (CH₂CH₃ slår CH₃, fordi C slår H) i stedet for den gamles atomnummer 7; uden Kemichael; ethen af fire H er et påskeæg; ombygget 10. okt. 2026 efter brug med elever: spillet handler om cis og trans med E og Z som tilvalg i panelet (fanerne hedder nu Dobbeltbindingen, Cis eller trans? og E og Z (ekstra)), al tekst står på ét kort øverst i scenen i stedet for statuslinjen nederst og opgavekortet i panelet, og bytteopgaverne har A og B side om side i tre skridt (byt, vend B om, svar) uden omridset |
| `spejlbilledeisomeri` | ja | `kemi-b-filer/samling_b_bindinger_isomeri.html` som nr. 4 "Spejlbilledeisomeri" i B3 (nr. 3 fra 26. okt. 2026, nr. 4 fra 30. okt., brugerens ønske; den gamle ligger i `kemi-c-filer/arkiv/b6.2_spejlbilledeisomeri_oldversion.html`); ny, 2. okt. 2026, afløser `kemi-b-filer/b6.2_spejlbilledeisomeri.html` (fra 9. okt. 2026 B3 knap 3, før B4 knap 7) i tre faner: Spejlbilledet (molekylet drejes med musen mod sit spejlbillede og klikker på plads; grønne og røde ringe; fire forskellige grupper giver højst 2 af 4, og et bytte af to grupper giver spejlbilledet), Find C-atomet (13 molekyler tegnet af `../molekylemotor/`, eleven sætter stjerner på de asymmetriske C-atomer, Vis alle H) og R eller S (den gamles kuglemodel, hvor eleven selv nummererer, drejer gruppe 4 væk og vælger R eller S; buen 1 → 2 → 3 til sidst); uden Kemichael, hjælpen i statuslinjen som `afstemning`; carvon (mynte og kommen) bag spejlet er et påskeæg |
| `organiske_navne` | ja | `kemi-b-filer/samling_b4,5,6.html` som nr. 1 "Organiske navne" i B4 med koden `b5navne` (3. nov. 2026, brugerens ønske sammen med Isomerjagten; nr. 1, fordi navnet kommer først i hvert afsnit i B4, som Navngivning i B3); ny, 10. okt. 2026, bygget fra bunden til B4 Funktionelle grupper og afsnit B3.1 i Kemibogen B (brugerens ønske: navne til funktionelle grupper med tydelige kontakter, der bestemmer, hvilke stofklasser der er med). Tre faner: Giv navnet (zigzagformlen på et whiteboard; navnet bygges i bogens fire trin som brikker på kortet og ét klik i formlen: stamme, nummerering, endelse, forled; det gule i formlen er det, kortet spørger om lige nu, og et svar får kun navnedelens farve på stregerne, brugerens ønske efter første test), Tegn molekylet (navnet delt i sine dele på kortet; eleven tegner på molekylemotorens tavle med Kæde, −OH, =O og −NH₂, og motoren siger, hvad tegningen hedder, og hvilken del af navnet der ikke passer) og Flere grupper (19 stoffer som mælkesyre og citronsyre: klik på en gruppe og vælg stofklassen; C=O og OH på samme carbonatom er én gruppe). Seks kontakter i panelet (alkohol, aldehyd, keton, carboxylsyre, ester, amin; de fire første er slået til fra start, og et link kan vælge dem med `?med=`). Uden Kemichael, med scenekortet fra `sc7.5` og `sc4.4`. Alle navne og tegninger kommer fra `../molekylemotor/`, som ikke er ændret. Selvtest ALT OK (174). |
| `salenvir` | nej | ny, 22. okt. 2026, et virtuelt laboratorieforsøg bygget som superanimation (brugerens valg, da den blev spurgt efter stop-listen: "Som superanimation"): syntesen af Salenvir (salen) fra SDU's øvelsesvejledning "Organisk syntese af et potentielt antiviralt lægemiddel mod HAB-virus", kun syntesevejledningen, ikke introduktionen og afstemningen. Én fane med ti trin (magneten, 1,4 mL salicylaldehyd med pipette og pipettebold, 100 mL ethanol med måleglas, omrøring og varme, et gæt og 0,5 mL ethylendiamin dråbevis ved 75 °C, TLC med P og R under UV-lampen, til reaktionen er færdig, isbad, sugefiltrering med Büchnertragt, tørring under varmelampe og det praktiske udbytte, smeltepunkt); kortet øverst viser ét skridt ad gangen. Gjort mere brugervenlig samme dag (brugerens ønske: uret, der tikkede, var stressende, opløsningen kogte under spørgsmålene, og afmålingen var træls): intet ur, tiden går kun i korte animationer, opløsningen holdes på 75 °C, og en grøn knap ved tingen gør hvert skridt med opskriftens mængde (et klik eller træk på tingen gør det samme); fejl, der stadig kan ske, får en konsekvens (urglas, der ikke er vejet, våde krystaller); uden Kemichael, gul hintknap med Vis svaret; magnetloppen, der hopper, er et påskeæg; ikke i menuen, men linket fra Kemibogen B8.6 TLC med `#trin6` (23. okt. 2026) |
| `ringslutning` | ja | `samling_b7.html` som nr. 1 med koden `b7.10` (12. nov. 2026, brugerens ja; den gamle b7.10 bliver liggende, til den byggede bog linker hertil); ny, 9. nov. 2026 (brugeren: "Start med at lave en afløsning til b7.10"), afløser `kemi-b-filer/b7.10_ringslutning_kulhydrater.html` (B7 knap 1, `b7.10`), når brugeren siger til. Afsnit B7.2 Ringslutning i Kemibogen B. Tre faner: Ringen lukker sig (glucose og fructose; nummerér carbonatomerne, find oxygenatomet, læg kæden på siden, bøj og luk ringen, α eller β, åbn og luk til β-glucose), Fra fischer til haworth (nummerér ringen, sæt OH-grupperne for β-glucose, α-galactose og β-mannose, og den anden vej for β-allose) og Ligevægten (100 molekyler fra ren α-glucose til 36 % α og 64 % β, dynamisk ligevægt, den åbne kæde og Fehlings væske, der forskyder ligevægten). Molekylerne tegnes af en egen model (`js/sukker.js`) i bogens stil. Papirkortet fra start, ingen Kemichael. Selvtest ALT OK (67). |
| `polysaccharider` | ja, B7 nr. 2 | `kemi-b-filer/samling_b7.html` som nr. 2 (`?emne=b7.3`, 10. nov. 2026, brugeren: "Den skal bare ind i menuen og på kemibogen"); ny, 9. nov. 2026 (brugeren: "du må gerne forsøge at lave en animation til b7 med dette udgangspunkt", dvs. forslaget "Kartoffel eller træ" fra B7-brainstormen), bygget fra bunden. Afsnit B7.3 Disaccharider og polysaccharider i Kemibogen B. Tre faner: Byg kæden (amylose: vælg α-glucose, klik på de to OH-grupper, der reagerer, kondensation med vand ud, kæden vokser og snor sig som en spiral, formlen (C₆H₁₀O₅)ₙ; cellulose: vælg β-glucose, træk i den nye ring for at vende den om, lige kæder side om side med hydrogenbindinger), Forgreninger (α-1,6-bindingen i amylopectin og et kapløb, hvor enzymer klipper glucose af enderne på amylose, amylopectin og glykogen med 30 enheder og 1, 3 og 9 ender) og Spyt og iod (iodprøven på kartoffel og vat med I₃⁻ inde i spiralen i luppen, og amylase i spyt, der klipper stivelse til maltose, men preller af på cellulose). Haworthformler og sekskanter i bogens stil (`js/enhed.js`). Papirkortet fra start, ingen Kemichael. Selvtest ALT OK (70). |
| `aminosyrer` | ja, B7 nr. 3 | `kemi-b-filer/samling_b7.html` som nr. 3 (`?emne=b7.7`, 12. nov. 2026, brugeren: "Når du er færdig med dette, må du gerne lægge den på animationspanelet"), med linjen til `til_panelet.js`; ny, 10. nov. 2026 (brugeren: "Du har tidligere haft en forslag om en animation til aminosyrer, som passer til kemibogen. Den må du gerne begynde på nu", dvs. forslaget "Aminosyren og pH" fra B7-brainstormen 9. nov.), bygget fra bunden. Afsnit B7.7 Aminosyrer i Kemibogen B. Tre faner med valin: Tre former (eleven trækker hydronen fra −COOH til −NH₂ og får amfoionen, klikker på den gruppe, der optager en hydron fra en oxoniumion i sur opløsning, og den, der afgiver en til en hydroxidion i basisk opløsning; bagefter er pH-skyderen fri), Fordelingsdiagrammet (20 valinmolekyler i et vindue; diagrammet tegnes, hvor skyderen har været; find pH = pKₛ = 2,32, og regn pHᵢₛₒ = 5,97 i et felt på kortet) og Det elektriske felt (asparaginsyre, valin og lysin på et fugtet papir mellem minuspol og pluspol; fra 12. nov. finder eleven først formerne ved pH 6 ved at klikke på grupperne, så hvilken vandrer mod minuspolen, forsøget, og ved hvilken pH alle tre gør det; derefter to ukendte, X og Y, hvor eleven vælger gruppen for enden af sidekæden ud fra forsøget og finder glutaminsyre og lysin). Rettet 12. nov. efter brugerens dom ("Ser rigtig godt ud"): diagrammet i fane 2 tegnes roligt fra pH 0, og kortet bliver stående. Glycin er ikke med (elevernes forsøg). Formler i bogens stil i `js/molekyle.js`. Papirkortet fra start, ingen Kemichael. Selvtest ALT OK (100). |
| `proteiner` | ja | `kemi-b-filer/samling_b7.html` som nr. 4 (koden `b7.8`) fra 13. nov. 2026; ny, 12. nov. 2026 (brugeren: "Lav følgende superanimation ... Strukturens fire niveauer, bindingerne, denaturering og hydrolyse er svære at forstå ud fra stillbilleder. Kapitel B7 har animationer til 7.2, 7.3 og 7.7, men ikke til proteinerne"; overskriften i bestillingen sagde B6.7 Puffersystemer, men beskrivelsen handler om proteiner), bygget fra bunden. Afsnit B7.8 Proteiner i Kemibogen B. Tre faner: Peptidbindingen (klik på de tre atomer, der bliver til vand, når alanin og glycin kondenserer; træk serin hen til C-enden, så tripeptidet hedder Ala-Gly-Ser; hvor mange vandmolekyler ved 8 aminosyrer; byg kæden som perler efter en opskrift), Foldningen (tegn de seks hydrogenbindinger mellem to stykker kæde, så de bliver et β-foldeblad; skub en lige kæde sammen til en α-helix; træk spiralen ned over foldebladet, så de fire bindinger mellem sidekæderne dannes, og giv dem navne; hæmoglobin og den kvaternære struktur) og Denaturering og hydrolyse (æggehvide i et glas og et protein i luppen: varme over 60 °C bryder de svage bindinger, lav eller høj pH fjerner ionbindingen, disulfidbroen og peptidbindingerne holder; klik på den binding, vand spalter; sortér fem eksempler i denaturering og hydrolyse; til sidst er begge skydere fri). Strukturformler i bogens stil (`js/formel.js`), proteinet som grønt rør med kuglemodeller af sidekæderne (`js/protein.js`). Papirkortet fra start, ingen Kemichael. Selvtest ALT OK (81). Brugeren har ikke set den endnu. |
| `log_p_og_log_d` | ja | `kemi-b-filer/samling_b8.html` som nr. 1 før TLC (koden `b8.4`) fra 13. nov. 2026; ny, 12. nov. 2026 (brugeren: "Lav gerne følgende superanimation: B8.4 log P og log D, hvor skilletragten med octanol og vand får en pH-skyder"), bygget fra bunden til afsnit B8.4 i Kemibogen B på grundstellet fra `sb7.7`. Rettet 13. nov. 2026 efter brugerens første dom ("god animation", men formlerne skal inddrages, stof X skal være tydeligt fra start, fane 2 og 3 for tekniske, formlen bag en kontakt markeret svær, kuglerne skal hedde BH⁺, gerne ekstraopgaver uden stillads): strukturformler i bogens stil (`js/struktur.js`: paracetamol, glucose, ibuprofen, HA ⇌ A⁻, BH⁺ ⇌ B, lidocain), kvalitative trin, og ekstraopgaver uden hints fra panelet med kontakten Svær (`js/ekstra.js`). Fane 1 Log P (ryst, 15 og 5, Kꜰ = 3,0, log P = 0,48, glucose eller ibuprofen), fane 2 Log D og pH (acetylsalicylsyre: den uladede form, kurven, mavesæk eller blod, log D = log P, falder 1 pr. pH) og fane 3 Syre eller base (amfetamin: kurven, BH⁺ afgiver H⁺, mavesæk eller tyndtarm, lidocain i blodet). Selvtest ALT OK (107), også prøvet med rigtig mus. Brugeren har ikke set rettelserne. |
| `tlc` | ja, B8 nr. 1 | ny, 27. okt. 2026, bygget fra bunden til afsnit B8.6 TLC i Kemibogen B (brugerens ønske: en generel superanimation om teorien og anvendelsen af TLC, der kan bruges i animationspanelet; Salenvir har kun TLC som ét trin). Tre faner: Tovtrækningen (spinat og gulerod på en plade i et kar, fire flasker fra heptan til propanon og en lup over pladens overflade, hvor lutein hænger fast med hydrogenbindinger, og caroten følger med væsken; gæt, kør, stationær og mobil fase, ren heptan, ren propanon og find den bedste løbevæske), Rf-værdien (en tør plade med lineal, gul aflæsningsstreg og lup ved linealen; felter på kortet, formlen som tre brøker, tre pletter, linealen ved kanten, den lange plade og hvilke tal der kan være en Rf-værdi; notesblok med pæne beregninger) og Læs pladen (seks sager med UV-kasse som bogens figur: chokoladelinser, hovedpinetabletten, er reaktionen færdig, er produktet rent, pillen fra nettet med to løbevæsker og koffein i drikke). Rf regnes af en model (Rf = 1 / (1 + k), Snyders eluentstyrke) og rammer bogens figurer; luppen viser den samme andel. Scenekortet, Indsend svar og låsen fra `sb4.4`; uden Kemichael; startlinjen med kuglepen er et påskeæg. Samme dag, efter brugerens "for meget flimmer": luppen er skjult, til en opgave spørger til den (knappen Vis luppen), den bevæger sig roligere, og ringe og skilte står stille. Selvtest ALT OK (196). I menuen som B8 Medicin nr. 1 (ny `kemi-b-filer/samling_b8.html`, kode `b8.6`) |
| `absorptionsspektre` | ja | `samling_b9.html` som nr. 1 med koden `b9.1` (3. nov. 2026, koden `b5.1` fra 28. nov. 2026; den gamle i `kemi-c-filer/arkiv/`). **Fra 5. dec. 2026 (T28) på opgavemotoren med fire faner:** Lys og farver (lommelygte, prisme, rød saft, permanganat og kobber(II)sulfat med farvecirklen, fuldt stilladseret), Spektret (spektrofotometer, E129 og E133 med λmax, sodavand med E102 og E133, Byg farven), Konjugeringen (buta-1,3-dien og penta-1,4-dien, kæden fra 217 til 470 nm, lycopen og dibrom) og Chromoforen (stilben, smørgult, indigo og to udfordringer med β-caroten og E129). **Runde T28b samme aften:** Byg farven er ekstraopgave, highscoren Ram farven har sin egen fane 5 med Øv uden tid, farvecirkel på fane 3 og 4, slutfejring og Nulstil alt; se dens README. Den første udgave: ny, 2. okt. 2026, afløser `kemi-b-filer/b9_1.Absorbtionsspektrum.html` (B9 knap 1) i tre faner: Farven (lampen sender hvidt lys gennem en kuvette til et øje, farvecirklen og spektret, hvor arealet under kurven har lysets farver; eleven trækker selv en top til gul, blå, lilla og rød, og for de fem stoffer fra den gamle findes toppen og farven, mens kuvetten er dækket), Konjugeringen (polyenet H(CH=CH)ₙH bliver længere, til det er farvet ved 8, orange ved 11 og rødt ved 13; lycopens 11 konjugerede blandt 13 dobbeltbindinger, brom, der bryder chromoforen, og tomatregnbuen) og Chromoforen (otte molekyler fra hexatrien til indigo og Allura rød; eleven markerer det største konjugerede system med C=O og N=N og vælger farven); alle farver regnes af spektret med CIE-farvefunktionerne, og navnet af farvetonen i CIELAB; Lambert-Beer er udeladt (sb9.3 ejer den); uden Kemichael, hjælpen i statuslinjen som `afstemning`; øjet blinker som påskeæg |
| `lambert_beer` | ja | `samling_b9.html` som nr. 2 med koden `b9.3` (3. nov. 2026; den gamle i `kemi-c-filer/arkiv/`); ny, 2. okt. 2026, afløser `kemi-b-filer/b9.3_lambert_beer_simulation.html` (B9 knap 3) i tre faner: Lyset (den gamles lampe, kuvette og detektor med fotoner, der nu absorberes efter I(x), en kurve "Lys tilbage" over strålen og seks forudsigelser, hvor eleven gætter først og prøver med skyderne eller ved at trække kuvetten bredere; 32 % bliver til 10 % og ikke 16 %, når c fordobles), Standardkurven (eleven måler vand, fem standarder og prøven i et spektrofotometer, lægger linjen gennem (0, 0) og aflæser prøven; fire opgaver, den sidste med et fingeraftryk, der skal tørres af) og Beregningen (otte regnestykker i Let, Middel og Svær med formlen først som sc6.1, tallene ind og resultatet med enhed på tavlen); tre rigtige stoffer (permanganat, FeSCN²⁺ og [Fe(phen)₃]²⁺) med ε fra tabellerne i mM⁻¹·cm⁻¹ i stedet for den gamles opdigtede ε i mg/L; uden Kemichael, hjælpen i statuslinjen som `afstemning`; solbriller på detektoren er et påskeæg |
| `spektrofotometri` | ja | `samling_b9.html` som nr. 3 med koden `b9.4` (3. nov. 2026); Breezer-knappen (`b9.2`) er fjernet, og koden sendes hertil; begge gamle i `kemi-c-filer/arkiv/`; ny, 2. okt. 2026, samler `kemi-b-filer/b9.2_forsøg_breezer.html` (B9 knap 2) og `b9.4_nitritforsøg.html` (B9 knap 4) i tre faner med stilladset efter sværhedsgrad: Sodavand (let: rød sodavand med E129, blindprøve, fem standarder, eleven regner hældningen, aflæser på grafen, regner c og fortyndingen), Nitrit (middel: sulfanilamid og koblingsreagens med ventetid og mikroniveauet fra den gamle, eleven regner standardernes c med fortyndingsformlen, bruger standardkurvens ligning, grænseværdien for drikkevand) og To farvestoffer (svær: grøn sodavand med E102 og E133 målt ved 427 og 630 nm, absorbanserne lægges sammen, kun resultatfelter); spektrofotometer med zoomboble og fotoner, træk kuvetter op i holderen, regnestykket som sc6.1 (skabelon, bogstaver, tal, resultat), Ny prøve; uden Kemichael, hjælpen i statuslinjen som `afstemning`; ufortyndet sodavand er et påskeæg. 5. dec. 2026 (T29) bygget om på `faelles/opgavemotor.js` med nye ChatGPT-figurer (R27) i fire faner efter B5.3 og T8.4: Standardrækken (blindprøve, fem standarder og sodavanden med 13,0 µM, kun valg og klik), Standardopløsningerne (pipette, målekolbe og sprøjteflaske, fortyndingsformlen for standard 1 og 3 og V_før med nye tal), Ligningen (knappen Lineær regression, hældningen og dens enhed, c = (A − b) / a, ε og ekstraopgaven i mg/L) og Nitrit (reagenserne, standardkurven, brøndvandet over grænseværdien og udfordringerne Åvandet og Den grønne sodavand fra T7.5). Ingen highscore. Selvtest ALT OK (204). Runde T29b samme aften: fane 2 uden V_før, fane 3 med 14 hjælpespørgsmål (y-aksen, x-aksen, enhederne, skæringen b, a = ε · l), [E129] som aktuel koncentration, nitritstandarderne måles med ét klik. Selvtest ALT OK (219); se mappens README |
| `spektroskopiopgaver` | ja | `kemi-b-filer/samling_b9.html` som nr. 4 (koden `b9.5`) fra 13. nov. 2026; den gamle ligger i `kemi-c-filer/arkiv/b9_5.spektroskopi_opgaver_oldversion.html`; ny, 12. nov. 2026, skal afløse `kemi-b-filer/b9_5.spektroskopi_opgaver.html` (B5 knap 4, koden `b9.5`), når brugeren siger til (brugeren: figurerne var "under niveau", og resten skulle følge standarden); de seks eksamensagtige opgaver i tre faner (Standardkurven, Indholdet, Det lineære område) med tabellen og Kopiér til regnearket i panelet, ε med enhed, c, fortynding, masse og det lineære område; tavlen som sb6.1 fane 3 med prøven fra genstand til kuvette i spektrofotometeret, standardkurven i bogens stil (B5.3) og superberegningerne i rammer; kobberkompleksets ε rettet til ca. 50 M⁻¹ · cm⁻¹ og bouillonen målt som NADH; papirkortet, ingen Kemichael. Selvtest ALT OK (75) |
| `atombygger` | ja | `samling_c1.html` og `samling_NV.html` direkte (26. sept. 2026); genvejen `kemi-c-filer/c1.1_atommodel_ioner.html` er tilbage for gamle links |
| `grundstofudstilling` | ja | `samling_c1.html` og `samling_NV.html`; den gamle c1.2 ligger i `arkiv/`; den første med tilbuddet om præsentationen |
| `afstemning` | ja | ny, 30. sept. 2026, afløser c1.4 "Afstem reaktioner" i to faner: Kuglerne (de syv reaktioner fra den gamle og tre nye; tallet foran med + og −, molekylerne som kugler i bakken før pilen og tomme pladser efter; Lad dem reagere sender hvert atom hen på en plads af sin slags, og det, der er tilovers eller mangler, bliver rødt; et klik på et atom i formlen ændrer det lille tal, så det bliver et andet stof, som aldrig godtages) og Skemaet (24 reaktioner i Let, Middel og Svær, eleven skriver tallene og tæller selv; optællingen er slået fra og hentes med en stor knap under tavlen, som er slået fra igen ved hver ny reaktion); **den første uden Kemichael** (brugerens valg 30. sept. 2026: hans hint var det svageste led). Al hjælp står i en statuslinje nederst i scenen med den ene store knap, og hintet er en trappe på tre trin (hvilket atom › tæl det › hvilket tal der skal rettes), hvor atomet lyser i scenen og i regnskabet; et forkert svar gør pilen rød og ryster linjen, et rigtigt giver stemplet AFSTEMT og et grønt glimt; O₃ er et påskeæg; `samling_c1.html` som c1.4 og `samling_NV.html` som nr. 3 (30. sept. 2026); den gamle ligger i `kemi-c-filer/arkiv/c1.4_opgaver_afstemning_oldversion.html` |
| `byg_figuren_c1` | ja | `samling_c_bygfiguren.html` som nr. 1 "Atomer" (`?emne=c1.byg`; Byg figurens eget panel fra 2. nov. 2026, før nr. 5 i `samling_c1.html`); ny, 28. okt. 2026, bygget fra bunden som en sjette måde at træne fagord på (brugerens valg blandt tre forslag: "byg figuren er en vild ide ... Begynd gerne at bygge den som en superanimation"). Fire faner, én pr. afsnit i kapitel 1, med hver sin figur i bogens stil (glas, lup og model; stofinddeling; periodesystem; carbonatom med lup, grundstofkort, ladningsregnskab og isotoper; chlor og argon i skalmodellen og periodesystemets grupper; reaktionsskemaet for vand). Figuren bygges i tre lag: eleven trækker fagord fra bakken på kortet op på gule pladser og trykker Indsend svar, rigtige ord låses, og delen bliver bygget; forkerte ryger tilbage med ordets forklaring fra bogen eller en særlig fejltekst. Til sidst Mesterprøven med alle ord taget af. 40 af de 41 fagord fra bogens fagordliste til kapitel 1 (model taget ud 1. nov. 2026); forklaringerne er kopieret til `js/data.js`. Rettet 1. nov. 2026 efter brugerens første indtryk ("lidt svær", "for meget i blinde"): figuren kommer frem lag for lag uden farver og får farve, når ordene sidder, hver plads har et gult felt om det, den handler om, og ingen prik kan forveksles med en anden; pilen i 1.4 er lige. SVG i stedet for canvas; scenekortet, Indsend svar og den gule hintknap fra `sb8.6`; uden Kemichael. Selvtest ALT OK (1049). Samme dag: synonymer som "[ ] eller [ ]"-par, tydeligt klikvalg med gul ring, og tekst kan ikke markeres under træk. Fra 2. nov. 2026 er Mesterprøven afløst af en svær udgave med alle fagord på én gang (kontakt øverst i panelet). |
| `ioner` | ja | C2 nr. 1 (`?emne=ioner`, 5. dec. 2026); ny til C 2.1 og 2.2, tredje generation fra start: Fra atom til ion, Hovedgruppen, Ionernes navne og Ioner i hverdagen og en fane 5 Highscore (Navne på tid). Samlet af `ioner` og `ioners_navne` fra samme dag, som ligger i `kemi-c-filer/arkiv/` |
| `salt_i_vand` (før `sc2.1_salt_i_vand`) | ja | `samling_c2.html` (26. sept. 2026); den gamle c2.1 ligger i `arkiv/` |
| `saltbygger` | ja | `samling_c2.html` (26. sept. 2026); bygget om sept. 2026 og igen 4. dec. 2026 på opgavemotoren (T44: ladningsklodserne fra C 2.3, intet panel, ingen Kemichael); den gamle c2.2 ligger i `arkiv/` |
| `kemikalielageret` | ja | `samling_c2.html`; den gamle c2.3 ligger i `arkiv/` |
| `faeldningsreaktioner` (før `sc2.4_faeldningsreaktioner`) | ja | `samling_c2.html`; den gamle c2.4 ligger i `arkiv/`; let gennemgang 10. dec. 2026 (præsentationen ud, handlingen halvfed på egen linje, ✓ Rigtigt, skala.js) |
| `faeldning` (Forsøg: Fældning) | ja | 22. dec. 2026: Dråbeforsøget løftet til fotostil og Ukendt salt som fane 2; afløser `v2/superlab/faeldning`, som ligger urørt; henter fældningstabellen fra `faeldningsreaktioner` |
| `byg_figuren_c2` | ja | `samling_c_bygfiguren.html` som nr. 2 "Ionforbindelser" (`?emne=c2.byg`, 2. nov. 2026; `c2.7` sendes stadig videre til B2.7); ny, 1. nov. 2026 (brugeren: "Lav kapitel 2"), Byg figuren til kapitel 2 efter opskriften i `byg_figuren_c1/README.md`: fire faner (2.1 ét lag og 2.3 to lag, begge uden Mesterprøve; 2.2 fire lag med ionkort og navneskilte; 2.4 to lag), alle 32 fagord. Motoren er den samme som i sc1.5 og holdes ens. Selvtest ALT OK (767). Fra 2. nov. 2026 er Mesterprøven afløst af en svær udgave med alle fagord på én gang (kontakt øverst i panelet). |
| `elektronprikformler` | ja | `samling_c3.html` og `samling_NV.html`; bygget om 25. okt. 2026 (brugerens valg "Byg med elektronerne": eleverne klikkede sig frem til svaret og læste ikke teksten, der stod spredt på siden): fanen Byg følger bogens fremgangsmåde i tre trin pr. molekyle, eleven tegner selv elektronerne om hvert nyt atom (klik ved en side, det periodiske system med hovedgrupperne ved siden af), trækker uparrede elektroner sammen til fælles elektronpar farvet efter atomet som i bogens figur (programmet laver aldrig en binding selv), og tæller til sidst elektronerne om ét atom, hvorefter stregformlen kommer frem; ti molekyler (H₂ er nyt); Find fejlen med de tolv tegninger, nu af "en elev", hvor et klik kun vælger; Indsend svar overalt, al tekst på kortet øverst i midten og låsen fra `sb4.4`; Kemichael og præsentationen er taget ud. Selvtest ALT OK (57) |
| `rumlig_opbygning` | ja | `samling_c3.html` og `samling_NV.html` (26. sept. 2026); den gamle ligger i `arkiv/` som `c3.2_rumlig_opbygning_oldversion2.html`; var sat på pause med for mange bugs; 24. sept. 2026 delt i to: sc3.2 har kun formen (byg molekylet, molekylerne), polaritet og vandstrålen er flyttet til sc3.3 |
| `polaere_molekyler` | ja | `samling_c3.html` og `samling_NV.html` (26. sept. 2026); ny, sept. 2026, afløser c3.3: elektronegativitet som tovtrækning om elektronparret (lille periodisk system, upolær/polær/ion), polær eller upolær og vandstrålen, flyttet fra sc3.2; Kemichael præsenterer; den gamle c3.3 ligger i `arkiv/` |
| `blandbarhed` | nej, **i fryseren fra 10. dec. 2026** | taget ud af `panel/menu.js` og `samling_NV.html` (Niels: "lige nu virker animationen bare ikke særligt godt for mig"); mappen er urørt, og links til den (også fra Kemibogen) viser Vand eller heptan via `GAMMEL` i `panel/panel.js`. Før i menuen fra 26. sept. 2026 som afløser for den gamle c3.4, der ligger i `arkiv/` |
| `blandbarhed_inaktiv` | nej | kasseret sept. 2026, reservedele; afløst af `blandbarhed` |
| `vand_eller_heptan` | ja | `samling_c3.html` og `samling_NV.html` (26. sept. 2026); afløser c3.5 "Gæt polaritet". Stor gennemgang 10. dec. 2026 (generation 3, opgavemotoren): fire faner, Vand og heptan (med fri leg), Polære grupper, Tommelfingerreglen (udfordring: en alkohol med to OH-grupper) og Highscore; stativ med et glas vand og et glas heptan, pipette eller spatel, ét lag eller to; ingen Kemichael; den gamle c3.5 ligger i `arkiv/` |
| `byg_figuren_c3` | ja | `samling_c_bygfiguren.html` som nr. 3 "Molekyler" (`?emne=c3.byg`, 2. nov. 2026); ny samme dag (brugeren: "Lav Byg figuren til kapitel 3"), efter opskriften i `byg_figuren_c1/README.md`: fire faner (3.1 tre lag og Mesterprøven med NaCl ved siden af Cl₂ og prik- og stregformler af vand, CO₂ og N₂; 3.2 former og talforstavelse i ét lag; 3.3 tabellen med elektronegativitet og bindingstyperne i ét lag; 3.4 vand, propan-1-ol og to reagensglas i to lag), alle 21 fagord. Motoren er den samme som i sc1.5 og sc2.7 og holdes ens. Selvtest ALT OK (567). Fra 2. nov. 2026 er Mesterprøven afløst af en svær udgave med alle fagord på én gang (kontakt øverst i panelet). |
| `molarmasse` | ja | `samling_c5.html` (26. sept. 2026); ny, sept. 2026, afløser c5.1 (vægten, skålvægten, ukendt stof); den gamle c5.1 ligger i `arkiv/` |
| `stofmaengde` | ja | `samling_c5.html` (26. sept. 2026); ny, sept. 2026, afløser c5.2 (vægten med klumper på 1 mol, flest atomer, afvejning); den gamle c5.2 ligger i `arkiv/` |
| `stofmaengdeberegning` | ja | `samling_c5.html` (26. sept. 2026); ny, 25. sept. 2026, afløser c5.3 "Stofmængdeberegning" med n = m / M: Formlen (seks runder, hvor eleven trækker n, m, M, navne, enheder og regnetegn op på en tavle, stilladset forsvinder runde for runde, gram streges ud i g / (g/mol) = mol, formlen vendes til m = n · M og M = m / n, og til sidst skrives formlen og enhederne uden brikker), Vægten (de seks gamle opgaver med formlen først og tallet med enhed; bunken på vægten deles i poser med 1 mol) og Hurtigrunden (12 spørgsmål på tid, fejl kommer igen, rekorden huskes); formeltrekanten kun som andet hint, når formlen vendes; uden Kemichael fra 9. okt. 2026 (gul hintknap); en muldvarp er et påskeæg; den gamle c5.3 ligger i `arkiv/` |
| `aekvivalente_maengder` | ja | `samling_c5.html` (26. sept. 2026); ny, sept. 2026, afløser c5.4 (pølsevognen med hotdogs og dobbeltburgere, begrænsende ingrediens og overskud, molekyler i et kammer, hvor hver figur til sidst er 1 mol, og tavlen med søjler, hvor et rigtigt svar fylder netop sine blokke; afstemning kun på Svær); lutter agurker er et påskeæg; den gamle c5.4 ligger i `arkiv/` |
| `maengdeberegning` | ja | `samling_c5.html` (26. sept. 2026); ny, 25. sept. 2026, afløser c5.5 (Vejen: pulver på en vægt bliver til poser med 1 mol, poserne går gennem reaktionspilen og vejes; Skemaet: de gamle opgaver med afstemning, trinvis eller frit, og en skålvægt, der står lige, når alle masser er fundet; Begrænsende mængde: poserne reagerer i hele sæt, og resten ligger tilbage). Uden Kemichael fra 9. okt. 2026 (gul hintknap, hint og svar i opgavekortet), og der er ingen knapper til præsentationen (brugerens valg); den gamle c5.5 ligger i `arkiv/` |
| `idealgasligningen` | ja | `samling_c5.html` (26. sept. 2026); ny, 25. sept. 2026, afløser c5.6 i to faner (brugerens valg): Stemplet (cylinderen med stempel, lodder, varmeplade, gasflaske og lås fra den gamle; quizzen er blevet til syv forudsigelser, hvor eleven gætter først og prøver selv, og modellen er facit; pV-grafen står i scenen; et stop ved 60 L) og Beregningen (tolv opgaver i Let, Middel og Svær med formlen først, instrumenter, der er dækket, til tallet er regnet, en tavle med de pæne beregninger og en besked til °C, R = 8,314, mL og 24 L pr. mol); bar og R = 0,0831 L·bar/(mol·K) som i kompendiet i stedet for den gamles opfundne konstant; uden Kemichael fra 9. okt. 2026 (gul hintknap); 22,4 L ved 0 °C er et påskeæg; den gamle c5.6 ligger i `arkiv/` |
| `natron` | ja | `samling_c5.html` som c5.7 (27. sept. 2026); ny, 27. sept. 2026, afløser c5.7 "Forsøg: Natron", der var tør (brugerens ønske: mere spændende): Forsøget (gæt først mellem A Na₂O, B Na₂CO₃ og C NaOH; diglen på vægten, trefoden og brænderen med Sluk, Lav og Høj; høj flamme fra start får pulveret til at sprøjte; en varm digel vejer for lidt; vej, til to vejninger giver det samme; luppen med Na⁺ og HCO₃⁻, hvor det, der bliver tilbage, står som ?, til dommen er faldet), Hypoteserne (n(NaHCO₃) og for hver hypotese afstemning, n og m med formlen først og brøkfelter som sc5.3; hver hypotese bliver en streg på grafen ved siden af vejningerne; dommen med reaktionen som kugler) og Fejlkilder (seks, gruppe 1 og 2, gæt først); journalen til udskrift og Snyd-knappen med snydebeviset fra den gamle; uden Kemichael fra 9. okt. 2026 (gul hintknap); kagen på katederet forsvandt med ham; den gamle c5.7 ligger i `arkiv/` |
| `staaluld` | ja | `samling_c5.html` som c5.8 (27. sept. 2026); ny, 27. sept. 2026, afløser c5.8 "Afbrænding ståluld" med de samme elementer: Forsøget (et gratis gæt først på tre kort med billeder, Lettere, Det samme og Tungere (brugerens ønske: den gamle hypoteseskærm var invasiv og kedelig); så en klump ståluld på en nulstillet vægt, m(før), en bunsenbrænder tænder ulden (28. sept. 2026: i stedet for et batteri), den gløder og bliver sort, i luft går den ud, før alt jernet har reageret, og kun ilt fra flasken bringer den helt til ende (brugerens ønske 28. sept. 2026), og m(efter) aflæses, når vægten står stille; luppen med jernatomer, O₂ og N₂, hvor den inderste del af jernet ikke når at reagere; to målinger) og Beregningen (n(Fe), n(oxid) og m(oxid) med formlen, mellemregningen i brøkfelter og resultatet som sc5.3, og søjler med jern og ilt; til sidst den gamles spørgsmål om, hvorfor vægten viste mindre). Rettet 5. okt. 2026 efter brugerens test: startskærmen med gættet dækker hele scenen, er ikke gennemsigtig og har en kort indledning, og intet bevæger sig bag den; brænderen har en gul ring og skiltet "Klik for at tænde" (iltflasken "Klik for mere ilt"); tavlen på fane 2 er et mængdeberegningsskema som sc5.5 (m, M og n under hvert stof, pile for vejen) i stedet for en linje med oplysninger, og regnestykket står kun i panelet; omskifteren Let / Svær vælger reaktionsskemaet (Svær: 3 Fe + 2 O₂ → Fe₃O₄, n(Fe₃O₄) = n(Fe) / 3, også via `#svaer`); stjernekasteren er fjernet; uden Kemichael (brugerens valg 5. okt. 2026), hjælpen i en statuslinje i scenen på fane 1 med feltet til det tal, der aflæses, og på fane 2 lige under det trin, eleven er ved; mappen henter ikke længere filer uden for sig selv; den gamle c5.8 ligger i `arkiv/` |
| `lightergas` | ja | `samling_c5.html` som c5.9 (27. sept. 2026); ny, 27. sept. 2026, afløser c5.9 "Forsøg: Lightergas": Forsøget (lighteren vejes, gassen samles i et omvendt måleglas i et kar med vand, rumfanget aflæses i en lup, et gæt på massen, lighteren tørres på papir og vejes igen; to målinger), Beregningen (m(gas), n = V / Vₘ og M = m / n med formlen først, tavlen og søjlerne med methan til pentan, hvor elevens molarmasse er en stiplet linje; en ukendt gas med nye tal) og Fejlkilder (seks, to grupper, gæt først). Kemichael præsenterer ikke; han kommer kun ind ved påskeæggene, hvor forsøget går helt galt (brugerens valg): en tunet lighter giver en stikflamme eller suger vand ind (20 %), og gas på bordet antændes af en gnist. Tuningen (hætten af, pinden frem, løftet tilbage og frem igen) står bevidst ingen steder i animationen; se mappens README; den gamle c5.9 ligger i `arkiv/` |
| `betydende_cifre` | ja | `samling_c5.html` (26. sept. 2026); ny, 25. sept. 2026, afløser c5.10 "Afrunding/opskrivning" med de samme fem opgavetyper og runder på ti: Tæl cifrene (eleven klikker på de betydende cifre), Flyt kommaet (videnskabelig notation begge veje eller enheder med g, L og mol i fire niveauer, hvor Meget svær er låst, til de tre andre er klaret, fra 27. sept. 2026; kommaet hopper plads for plads, og eksponenten tæller med), Afrund (måletal eller regnestykker, nu også division) og Blandet (rekorden huskes); cifrene står som brikker på en tavle, og hver typisk fejl får sin besked; den uskrevne regel (tal mellem 0,01 og 100 skrives som almindelige tal) står i teorien, og ingen opgave bryder den; uden Kemichael fra 9. okt. 2026 (gul hintknap); et klik på kommaet er et påskeæg; den gamle c5.10 ligger i `arkiv/` |
| `kalk_i_muslingeskaller` | nej | ikke i menuen med vilje (brugeren 9. okt. 2026: hører ikke til i animationspanelet); linkes fra Kemibogens temaside om klima, så mappen hedder ikke længere `_inaktiv`; ny, 25. sept. 2026, bygget fra bunden ud fra NF-øvelsen med muslingeskaller (Havhaven), og gjort lettere 9. okt. 2026 (brugeren: for svær til HF, "meget brugervenlig"): Forsøget (gættet på et gult kort midt i scenen, så fire skridt på samme kort: m(før) aflæses med et klik på vægten eller det gule skilt, pulveret klikkes over i kolben en spatelfuld ad gangen, eleven venter, til vægten står stille, og aflæser m(efter) med et klik; et klik i den forkerte rækkefølge får én linje med forklaringen; luppen med H₃O⁺, CO₃²⁻ og CO₂ kommer frem med det første pulver; alt på én gang sprøjter), Beregningen (Uden mol er standard: formlen vælges blandt tre, tallene sættes ind, og der regnes med 2,27; Med mol via omskifteren eller `#mol`: formlen skrives, n = m / M, 1 : 1, m = n · M, og en opgave baglæns) og Fejlkilder (gruppe A og B side om side, seks fejl fra den letteste til den sværeste, gæt først på kortet i scenen, kalkindholdet under hver kolbe); uden Kemichael (gul hintknap på kortet); hjertemuslingen er et påskeæg |
| `et_mol` | ja | `samling_c5.html` som nr. 3 efter Stofmængde med koden `c5.mol` (23. okt. 2026, brugerens ja; knapperne efter rykkede et nummer, koderne c5.3 til c5.10 er uændrede); Kemibogen 5.3 linker til den; ny, 23. okt. 2026, bygget fra bunden til afsnit 5.3 Stofmængde i Kemibogen C (brugerens bestilling: en fjollet superanimation om, at et mol er et enormt antal, der kan bruges som et antal; gæt med fire svar, hvor det rigtige ikke nødvendigvis er det største). To faner: Gæt et mol (otte gæt fra papirstakken over vingummibamser og sand til muldvarpene; efter gættet vokser en søjle op ad en tierpotens-stige fra ét stk. til 1 mol forbi kendte ting som Rundetårn, Månen og et badekar, og stigen zoomer ud, så alle fire svar og 1 mol ses; et forkert gæt får at vide, hvor mange tierpotenser det ramte ved siden af; til sidst en fjollet titel) og Tæl i mol (seks opgaver fra dusin til mol med sække, der fyldes, og typiske fejl som forkerte svar). Scenekortet og den gule hintknap fra `sc7.5` og `sb2.4`; uden Kemichael; moldagen er et påskeæg; potenser tegnes med rigtig hævet skrift. Selvtest ALT OK (161) |
| `byg_figuren_c5` | ja | `samling_c_bygfiguren.html` som nr. 5 "Beregninger" (`?emne=c5.byg`, 1. nov. 2026); ny samme dag (brugeren: "Du må også gerne lave kapitel 5 og kapitel 6 nu"), Byg figuren til kapitel 5 efter opskriften i `byg_figuren_c1/README.md`: seks faner med 19 af de 20 fagord (vejeanalyse taget ud på brugerens ønske) og gentagne ord (atommasse og koefficient fra kapitel 1, molarmasse, stofmængde og volumen igen). 5.2 med formelmassen som superberegning, 5.3 tegnet om med bogens vægte, æg og en lup med vandmolekyler, 5.5 med et større mængdeberegningsskema. Egen tegnehjælp i `js/lab.js` (bogens labtegninger overført fra `lav_figurer.py`) og `js/org.js` fra sc4.9; motoren er den samme som i sc1.5 og holdes ens. Selvtest ALT OK. |
| `koncentration` | ja | `samling_c6.html` som c6.1 (26. sept. 2026); bygget om 1. dec. 2026 (runde T14) på den fælles motor `faelles/opgavemotor.js` uden paneler: Stof og vand, Stofmængde eller koncentration?, Regn på opløsninger og Fortynding og fra T28c (5. dec. 2026) en fane 5 Highscore (Ram koncentrationen); se mappens README |
| `formel_og_aktuel` | ja | `samling_c6.html` som c6.2 (26. sept. 2026); Mohrtitreringen er rykket op som c6.3; afløste c6.3 og c6.4 (i `arkiv/`); bygget om 1. dec. 2026 (runde T17) på den fælles motor `faelles/opgavemotor.js` uden paneler: Fra salt til ioner (bogens figur i C 6.2 gjort levende), Regn på ioner og Blandinger og fra T28c (5. dec. 2026) en fane 4 Highscore (Find flasken); se mappens README |
| `mohrtitrering` | ja | `samling_c6.html` som c6.3 (28. sept. 2026, gamle `c6.5_eksperiment_mohrtitrering.html` i `arkiv/`); ny, 26. sept. 2026, afløser Mohrtitreringen, bygget som `sc7.4` (brugerens ønske: den må gerne minde om de andre titreringer): Titreringen (1,00 g havvand fra et af seks steder med kaliumchromat, 0,050 M sølvnitrat i buretten, skyderen ved hanen og 1 dråbe; kolben bliver uklar af AgCl, og rødbrune skyer forsvinder, så længe der er Cl⁻; farven regnes af opløselighedsprodukterne; luppen med 8 Cl⁻, der synker til bunds som AgCl, og kurven over Cl⁻, AgCl og Ag₂CrO₄), Beregningen (fire trin med formlen først og tavlen) og Fejlkilder (hed To kolber til 28. sept. 2026; seks situationer, heriblandt postevand og spildt havvand); Kemichael præsenterer som i sc7.4. Fra 18. okt. 2026 vælges indikatoren i toplinjen (brugerens ønske: chromat må ikke bruges i skolen): dichlorfluorescein fra start (gulgrøn til lyserød, indikatoren sætter sig på bundfaldet i luppen, kurven viser fri Ag⁺) eller kaliumchromat som før Fra T28c (5. dec. 2026) har den en fane 4 Highscore (Titrer på tid) og slutfejring. |
| `byg_figuren_c6` | ja | `samling_c_bygfiguren.html` som nr. 6 "Koncentration" (`?emne=c6.byg`, 1. nov. 2026); ny samme dag, Byg figuren til kapitel 6 efter opskriften i `byg_figuren_c1/README.md`: tre faner med alle 19 fagord (6.1 saltvand, etiket, målekolbe og fortynding i tre lag; 6.2 bogens figur med CaCl₂ før og efter med stofmængde, formelenhed og molær sat på igen; 6.3 chips, titreringsopstillingen og Mohrtitreringen i tre trin, med afvigelsen som superberegning). Egen tegnehjælp i `js/lab.js`; motoren er den samme som i sc1.5 og holdes ens. Selvtest ALT OK. |
| `kogepunkt` | ja | `samling_c4.html` (26. sept. 2026); ny, sept. 2026, afløser c4.1, brugerens første animation (varm op med glas og ballon og kurven, formen med tre isomerer af C₅H₁₂, hvem koger først i blandinger; tændstikken er et påskeæg); den gamle c4.1 ligger i `arkiv/` |
| `zigzagformler` | ja | `samling_c4.html` som c4.2; de gamle c4.2, c4.3 og c4.4 ligger i `arkiv/`, og knap 4 og 5 er fjernet (C4, dengang C6, er omnummereret uden huller 26. sept. 2026); sept. 2026: quizzerne zigzag, navne og isomerer; fane 4 Opløselighed (den gamle c4.5 som spil) er taget ud 10. dec. 2026, og `#oploeselighed` sendes til `alkoholer_og_syrer#vand`; Kemichaels skuffe med klistermærker fra quizzerne til tegnebrættet; tegnebrættet var fane 1 og har fra 25. sept. 2026 sin egen side (`tegnebraet/`); motoren til at tegne og navngive molekyler ligger i `../molekylemotor/` og deles med tegnebrættet; den gamle c4.5 ligger i `arkiv/`, fanen har ingen egen knap |
| `forbraending` | ja | `samling_c4.html` som nr. 3 "Forbrænding" (koden `c4.forbraending`) fra 13. nov. 2026 (brugeren: "placere alle de andre nye animationer i menuen"); Tegnebræt er flyttet sidst som nr. 10 og beholder koden `c4.3`; ny, 12. nov. 2026, bygget fra bunden til Kemibogens afsnit 4.3 (Alkaners reaktioner), som kun linkede til `sc1.4`. To faner: Brænderen (bunsenbrænder med methan, luftregulering i fem trin fra gul, sodende flamme til blå, en kold ske på et stativ, der bliver sort, og en lup over flammen med kuglemodeller som i bogens figur `forbraending-flammer`: CO₂ og H₂O, over den gule flamme også CO og sod; fem opgaver med Indsend svar og "vælg alle, der passer") og Afstem forbrændingen (fem skemaer: methan, propan, pentan, ethan og methan med for lidt dioxygen, i den låste rækkefølge C, H, O som bogens `propan-afstem-trin`, med kuglerne under og regnskabet med før og efter, ½-knap og et trin om hele tal). Substitutionen ejes af `v2/superlab/substitution`. Brugerens første dom 13. nov. 2026: direkte til spørgsmålet efter et forsøg, spørgsmål, der ikke svarer på sig selv, fejring med konfetti og medalje, niveauerne Uøvet og Øvet (seks skemaer skrevet direkte) og en stor linje med trinnet og nedtonede atomer på Uøvet; selvtest ALT OK (219) |
| `addition_og_plastik` | ja | `samling_c4.html` som nr. 4 efter Tegnebræt (9. okt. 2026, brugerens valg: som i Kemibogen; link-koden er `c4.addition`); ny, 9. okt. 2026, bygget fra bunden til Kemibogens afsnit 4.4 (Alkener og addition) i tre faner: Addition (ethen som strukturformel med bogstaver som i bogen; eleven trækker brom, hydrogen eller vand fra en hylde hen til dobbeltbindingen, den åbner sig, to stiplede cirkler viser de ledige pladser, og molekylets to dele sætter sig på; navn og reaktionsskema kommer under produktet; ethan afviser brom med "ingen ledig plads", og propen træner at lægge atomerne sammen; hydrogen og vand kommer først på hylden med deres opgave), Bromvand (fem reagensglas A til E med et farveløst carbonhydrid over orange bromvand: hex-1-en, hexan, cyclohexen, cyclohexan og benzen; et klik eller musen ryster glasset, farven forsvinder eller flytter op i det øverste lag, eleven afgør mættet eller umættet, og glasset får sit navn; luppen viser det øverste lag med zigzagformler og ringe, hvor brom sætter sig på dobbeltbindingerne eller driver rundt; cyclohexan og benzen begynder med et gæt og en tegning af ringen på kortet) og Plastik (seks løse ethenmolekyler; et trækkes hen oven på et andet, dobbeltbindingerne åbner sig, og kæden vokser i begge ender med ét farvet felt pr. ethenmolekyle som i bogens figur; Zoom ud viser en hel kæde som en snoet streg med elevens stykke som en lille gul del og en frysepose; brom kan ikke sætte sig på kæden; til sidst udsnittet −CH₂−CH₂−); 16 opgaver; mønsteret er `staerke_og_svage_syrer` (al tekst på kortet øverst i scenen, ingen statuslinje, intet indforstået med en rolig gul ring om det, teksten handler om), og `js/fane.js` er taget derfra; uden Kemichael; holdt fri af `fedtstoffer` (ingen fedtstoffer eller hærdning), c4.7 Umættet fedt? og `v2/superlab/substitution` (ingen lampe, folie eller HBr); mappen har bogens afsnitsnummer, som nu også er pladsen i menuen; forsøget er låst uden for opgaven, og kun det glas eller molekyle, opgaven beder om, kan bruges (9. okt. 2026, som sc7.5); et tredje forsøg med ethan og fjerde klik på et glas uden for opgaven er påskeæg |
| `fedtstoffer` | ja | `samling_c4.html` som nr. 5 fra 9. okt. 2026 (nr. 4 fra 26. sept. 2026, da C4, dengang C6, blev omnummereret; link-koden er stadig `c4.4`); den gamle c4.6 ligger i `arkiv/`; sept. 2026: to faner (fabrikken, hvor eleven bygger fedtstoffer til fem kunder, og køkkenet, hvor fedtstofferne står i fryser, køleskab, på bordet og i solen, med molekylerne i et zoomvindue); det harske smør er et påskeæg |
| `umaettet_fedt` | ja | `samling_c4.html` som nr. 6 "Umættet fedt" (link-koden er stadig `c4.5`) og `samling_NV.html` som nr. 9 (koden `c4.7`) fra 12. nov. 2026; den gamle `c4.7_fedtstoffer_additionsreaktioner.html` ligger i `kemi-c-filer/arkiv/` med `_oldversion`. Ny 12. nov. 2026 (brugeren: "begynde med at lave fedtstof bromvand om til en superanimation"), rettet to gange samme dag efter brugerens dom (se mappens README). Afsnit 4.6 og øvelse 4.6b i Kemibogen. Tre faner: Ét molekyle (et fedtstof som i bogens figur på en lys tavle; eleven markerer dobbeltbindingerne mellem to carbonatomer, C=O er en fælde, og ét dibrommolekyle adderer til hver; mono- og polyumættet), Dryp og tæl (glas 1 til 5 i rækkefølge: olivenolie, rapsolie, kokosfedt, solsikkeolie og heptan foran en hvid plade; pipetten drypper én dråbe pr. klik, luppen til højre viser ét fedtstofmolekyle, og eleven indsender antallet af dråber, når farven bliver; intet gæt, men ét fagligt spørgsmål efter hvert glas; skemaet med minus glas 5) og Ukendte fedtstoffer (fire flasker med smør, tran, kokosfedt og rapsolie, varedeklarationerne i panelet). Modellen: én dråbe er ét dibrommolekyle, så farven bliver ved efter dråbe (dobbeltbindinger + 1); molekylerne er valgt efter bogens tabel og iodtallene (tran med EPA). Lavt papirkort på én række; ingen Kemichael. Selvtest ALT OK (392). |
| `alkoholer_og_syrer` | ja | `samling_c4.html` som nr. 5 "Alkoholer og syrer" (koden `c4.alkoholer`) fra 13. nov. 2026, efter Addition og plastik som i bogen; mapperne efter den er ikke omdøbt (som sc8.0 i C8); ny, 12. nov. 2026, bygget fra bunden til Kemibogens afsnit 4.5 (Alkoholer og carboxylsyrer), som kun havde sorteringsspillet og en underfane i sc4.2; 4.7, fordi sc4.5 er Byg et fedtstof. Tre faner med samme byggeplade (en kæde med 0 til 8 C, + og −, og −H, −OH og −COOH, der trækkes hen på kæden; Alle atomer eller Zigzag): Navnet (navnemaskinen, fælden med C i COOH, methansyre med kæden helt nede), Kogepunktet (termometer med 20 °C og en lup med parvise molekyler: kontaktfladen som bogens gyldne bånd og én hydrogenbinding pr. par alkoholer, to pr. par syrer) og I vand (reagensglas, der rystes og skilles i lag efter tommelfingerreglen, og en lup med ét molekyle i vand); 14 opgaver, navnet eller glasset skjult, til molekylet er indsendt; påskeæg H−OH og H−H; selvtest ALT OK (155). 8. dec. 2026 (T33) bygget om på `faelles/opgavemotor.js` med fem faner: Grupperne (fuldt stilladseret, ethan, ethanol, ethansyre og zigzagformlen), Navnene (tal i navnene, udfordring Pentan-3-ol), I vand (T11's lup og tommelfingerregel), Kogepunktet (bogens tabel, udfordring Pentan og butan-1-ol) og Highscore (Navne på tid). Selvtest ALT OK (184); se mappens README |
| `byg_figuren_c4` | ja | `samling_c_bygfiguren.html` som nr. 4 "Organisk kemi" (`?emne=c4.byg`, 2. nov. 2026); ny samme dag (brugeren: "du må også gerne lave kapitel 4"), efter opskriften i `byg_figuren_c1/README.md`: seks faner med alle 43 fagord og den svære udgave (4.1 rammer inden i hinanden med organisk kemi, carbonhydrid og alkan; 4.2 isomerer, hovedkæde og sidegruppe; 4.3 to flammer, optælling og substitution; 4.4 ethan, ethen og ethyn, bromvand, addition, polyethen og to ringe; 4.5 funktionelle grupper og stofklasser; 4.6 fedtsyrer, fedtstof eller triglycerid, hydrolyse og hærdning). Kapitlets egen tegnehjælp i `js/org.js`; motoren er den samme som i sc1.5 og holdes ens. Ikke at forveksle med forsøget `v2/superlab/fedt_i_chips`. Selvtest ALT OK (1146). |
| `syrebasereaktioner` | ja | `samling_c7.html` (26. sept. 2026); ny, sept. 2026, afløser c7.1: Hydronen (eleven trækker et H fra syren over på basens frie elektronpar i strukturformler; parret bliver hjemme, ladningerne følger med), Produkterne og Parrene på en tavle med tre sværhedsgrader og nye reaktioner hele tiden; forkerte svar og mærkater forklares ud fra fejlen; let gennemgang 8. dec. 2026: Kemichael, kaffekoppen og præsentationen ud, bogens ord, ny ChatGPT-tavle; den gamle c7.1 ligger i `arkiv/` |
| `ph_skalaen` | ja | `samling_c7.html` (26. sept. 2026); ny, 25. sept. 2026, afløser c7.2, der kun dækkede pH 4 til 10: Skalaen (tolv hverdagsstoffer, som eleven placerer på skalaen fra 0 til 14, før pH-metret måler dem), Luppen (1 prik = 1 ion, zoom i trin af ti, så hele skalaen kan tælles; fra pH 1 til 13 er 12 klik) og Fortyndingen (saltsyre og natronlud fortyndes 10 gange ad gangen, ét trin pr. glas, og syren bliver aldrig basisk); et præcist gæt er et påskeæg; den gamle c7.2 ligger i `arkiv/` |
| `ph_beregninger` | ja | `samling_c7.html` (26. sept. 2026); ny, 25. sept. 2026, afløser c7.3: eleven regner selv på en indbygget lommeregner, der skriver det tastede på én linje som en TI og under det, hvordan den har læst det (eksponent hævet, brøkstreg, egne parenteser blege), og som kan vise det samme som Maple-kode (rødt input, blåt resultat, eksakt uden komma); tre faner efter retning: Find pH (pH-metret måler bagefter), Find koncentrationen ([H₃O⁺] og [OH⁻] på etiketten) og Stærke syrer og baser (fra flasken til pH i op til fire trin); regnevejen med stationerne [OH⁻], [H₃O⁺], pH og c vokser med opgaven, og en pil kommer først, når eleven har valgt dens formel; hvert trin er delt i små bider (vælg formlen, tast på lommeregneren, der siger til, når tallet er rigtigt, og skriv svaret), og knappen hjælper med den bid, man er ved (Giv hint, så Vis formlen, Vis tasterne eller Vis svaret); teksterne og Kemichael er skrevet til en svag elev efter brugerens første test; forklaring på de typiske fejl; 42 på lommeregneren er et påskeæg; den gamle c7.3 ligger i `arkiv/` |
| `titrering_eddike` | ja | `samling_c7.html` som c7.4; den gamle c7.4 ligger i `arkiv/`; ny, 25. sept. 2026, afløser c7.4 som superanimation, ikke som superlab-animation (brugerens ønske): Titreringen (kolben står klar, eleven åbner hanen med en skyder, drypper til sidst og aflæser selv buretten; luppen viser syren som 8 figurer, og den sidste forsvinder, når kolben bliver lyserød; kurven og datatabellen til Excel fra den gamle), Beregningen (fire trin fra forbrug til masseprocent; eleven skriver selv formlen og så tallet, og de pæne beregninger kommer på en tavle) og To kolber (én ting ændret: vand, prøvens masse, koncentrationen af NaOH, spildt eddike; vand i buretten taget ud 7. nov. 2026, som i bogens 7.5); NaOH kaldes natriumhydroxid, aldrig natronlud; et resultat på hundrededelen er et påskeæg |
| `staerke_og_svage_syrer` | ja | `samling_c7.html` som nr. 2 "Stærke og svage syrer" (koden `c7.staerke`) fra 13. nov. 2026 (brugeren: "sætte stærke og svage syrer ind i bogen og animationsvinduet"), efter bogens rækkefølge; pH-skalaen, pH-beregninger og Titrering af eddike er rykket til nr. 3-5 og beholder koderne `c7.2`-`c7.4`; ny, 9. okt. 2026, bygget fra bunden til Kemibogens afsnit 7.2 (det eneste afsnit i kapitel 7 uden egen animation) i tre faner: To glas (saltsyre og eddikesyre på 0,10 M; et gæt, så trækker eleven et stykke kalk fra en skål ned i hvert glas, og det bruser kraftigt i saltsyren og næsten ikke i eddikesyren; et klik på et glas åbner luppen med de 100 molekyler, der er hældt i: i saltsyren 100 blå chloridioner og 100 røde oxoniumioner, i eddikesyren 99 grå hele molekyler og 1 af hver; så bytter eddikesyren hydroner frem og tilbage med små skilte, og ordene stærk og svag kommer til sidst), Stærk eller svag? (fem glas A til E uden navne; eleven afgør styrken ud fra luppen, glasset får sit navn, og pilen i reaktionsskemaet vælges; citronsyre med 8 ud af 100 og fælden Midt imellem; saltsyre og myresyre har fået etiket, og her gætter eleven først på luppen) og Fortyndet? (0,10 M eddikesyre mod saltsyre, der fortyndes 10 gange ad gangen med én knap, til der er 1 oxoniumion i hver lup; saltsyren er fortyndet, ikke svag, og eddikesyren er mest koncentreret; til sidst en tavle med fire flasker og to ord til hver); andelen regnes af Databogens pKs, antallet i luppen er gennemsnittet, og brusen følger [H₃O⁺]; pH-metret er et tilvalg i toplinjen, fordi bogen først indfører pH i 7.3; uden Kemichael og uden statuslinje nederst: al tekst står på ét kort øverst midt i scenen (også hint, forklaringen til et forkert svar og den gule hintknap) og ikke i panelet: de fire gæt som et stort gult kort, der blinker, hvis eleven klikker på forsøget først, derefter det, eleven skal gøre, og spørgsmålene med svarknapper samme sted, og når målet er løst, det grønne kort med svaret, forklaringen og knappen Næste opgave (brugerens ønsker efter første kig 9. okt. 2026: eleverne klikker, før de læser; mønsteret for reglen under Fælles krav); forsøget er låst, til kortet viser et forsøg, og teksterne er korte (brugeren samme dag: for meget tekst, og forsøget kunne startes før spørgsmålet); i luppen har partiklerne stoffets form (HCl og Cl⁻ kugler, eddikesyre aflang, salpetersyre en trekant), et helt molekyle er gråt med hydronen på som en lille orange kugle, ionen blå med minus og H₃O⁺ rød med plus, og signaturen er store mærker, man kan klikke på (brugerens ønske samme dag); tre klik på eddikesyrens ene oxoniumion er et påskeæg; kalk i stedet for forslagets magnesium (afsnit 7.2 slutter med syre og kalk); ikke i menuen |
| `byg_figuren_c7` | ja | `samling_c_bygfiguren.html` som nr. 7 "Syre/base" (`?emne=c7.byg`, 1. nov. 2026); ny samme dag (brugeren: "Derefter må du gerne lave kapitel 7"), Byg figuren til kapitel 7 efter opskriften i `byg_figuren_c1/README.md`: fem faner med alle 24 fagord (7.1 hydron, HCl + H₂O og vand som amfolyt; 7.2 stærk og svag syre i vinduer og neutralisation; 7.3 sur, neutral og basisk, pH-skalaen, BTB og pH-meter; 7.4 afløbsrens-eksemplet som superberegning med log og aktuel koncentration af oxonium og hydroxid som ekstra ord, brugerens ønske; 7.5 titrerkurven og phenolphthalein). Egen tegnehjælp i `js/lab.js`; motoren er den samme som i sc1.5 og holdes ens. Selvtest ALT OK (846). |
| `byg_figuren_c8` | ja | `samling_c_bygfiguren.html` som nr. 8 "Redox" (`?emne=c8.byg`, 1. nov. 2026); ny samme dag (brugeren: "må du også gerne lave byg figuren til kapitel 8"), Byg figuren til kapitel 8 efter opskriften i `byg_figuren_c1/README.md`: fire faner med alle 11 fagord (8.1 delreaktionerne med klammer og luppen med magnesium og oxygen; 8.2 spændingsrækken; 8.3 oxidationstal og skalaen med oxidation og reduktion igen; 8.4 mangans farver med permanganat). Tegnehjælpen `js/lab.js` er kopieret fra sc7.6; motoren er den samme som i sc1.5. Selvtest ALT OK (453). |
| `redoxreaktioner` | ja | `samling_c8.html` som knap 1 "Redoxreaktioner" med koden `c8.redox` (13. nov. 2026); de andre mapper i C8 fik samme dag nyt nummer efter knappen (se "Kapitel 8 omnummereret"). Ny, 12. nov. 2026, bygget fra bunden til Kemibogens afsnit 8.1 (brugeren: "Afsnit 8.1 Redoxreaktioner ... oxidation, reduktion, delreaktioner og oxidations- og reduktionsmiddel"); hed `sc8.0_redoxreaktioner` til 13. nov. Tre faner: Magnesium brænder (båndet antændes, luppen viser elektronerne i en blå bue fra magnesium til oxygen og bagefter iongitteret, Før, Brænder og Efter under luppen som bogens trinvise figur), Delreaktioner (e⁻ trækkes på plads i delreaktionerne for magnesium og dioxygen, lige mange elektroner, mærkaterne Oxidation og Reduktion, Reduktionsmiddel og Oxidationsmiddel, håndvarmeren med jern, og fra 13. nov. ekstraopgaverne Let, Middel og Svær med fire reaktioner hver og tal foran delreaktionerne) og Syre/base og redox (hydronen H⁺ i HCl + H₂O mod elektronerne i 2 Mg + O₂, kontakten Elektronprikker, fire mærkater, fire reaktioner at sortere). Papirkortet fra start, ingen Kemichael. Selvtest ALT OK (272). |
| `spaendingsraekken` | ja | `samling_c8.html` (26. sept. 2026); ny, 25. sept. 2026, afløser c8.1: Forsøget (fem stænger og seks glas med Mg²⁺, Zn²⁺, Fe²⁺, Cu²⁺, Ag⁺ og saltsyre; eleven trækker stængerne ned, luppen viser den afstemte reaktion med elektronerne, og skemaet med 25 forsøg fyldes ud; fem mål med spørgsmål, hvor de forkerte svar er rust, farvet zink og kogende syre), Rækken (eleven stiller selv de fem metaller og hydrogen i rækkefølge ud fra skemaet, og den lange række kommer frem) og Forudsig (ja eller nej, før stangen kommer ned, så produkterne og afstemningen ud fra elektronerne; 12 opgaver fra 1 : 1 til 3 : 2 og derefter tilfældige par af 8 metaller); en stang i Kemichaels kaffe er et påskeæg; rettet 3. okt. 2026 efter brugerens test: stangen bliver tyndere i syren, Kemichaels præsentation går ét trin ad gangen med Næste i taleboblen og en blinkende ramme om det, han peger på (mønsteret for reglen under "Kemichael"), fane 3 har et bredere panel med skemaet på én linje, og nikkel og tin er taget ud; den gamle c8.1 ligger i `arkiv/` |
| `oxidationstal` | ja | `samling_c8.html` som c8.2, én knap for de gamle c8.2 og c8.3 (26. sept. 2026); ny, 25. sept. 2026, afløser c8.2 og c8.3 i to faner (brugerens ønske): Reglerne (formlen på en tavle med et felt over atomerne, regnestykket og atomerne som brikker; de seks stoffer trin for trin fra c8.2 og de 25 øvestoffer i fire familier, en besked til hver typisk fejl) og Elektronerne (de tolv molekyler og ioner fra c8.3 som elektronprikformler; eleven gætter først, trækker så hvert elektronpar hen til det mest elektronegative atom, og regnskabet viser valenselektronerne minus dem, atomet har; reglerne svigter kun for H₂O₂ og OF₂); uden Kemichael fra 9. okt. 2026 (gul hintknap i arbejdsfeltet); de gamle c8.2 og c8.3 ligger i `arkiv/` |
| `redoxafstemning` | ja | `samling_c8.html` som c8.3 (26. sept. 2026, C8 omnummereret); ny, 25. sept. 2026, afløser c8.4 med de samme trin (oxidationstal, hvad oxideres, elektroner pr. atom, koefficienter, ladning, H⁺ eller OH⁻, vand) og 37 reaktioner i stedet for 7 (Let uden ilt, Middel i surt miljø, Svær med basisk miljø, H⁺ efter pilen og samme grundstof begge veje); en besked til hver typisk fejl, Giv hint og Vis svaret på hvert trin og en kontrol under skemaet. Bygget om 3. okt. 2026 (brugerens ønske efter brug: vægten var svær at afkode og fyldte for meget): tavlen fylder scenen med et stort skema, opgaven og trinnets spørgsmål står over den, alle felter kan udfyldes med en række taster lige under dem, Tjek og den gule hintknap står på tavlen under tasterne (ikke i panelet), og elektronvægten er et tilvalg bag knappen Elektronvægt i toplinjen (slået fra fra start); uden Kemichael, rundvisningen bag ? er bevaret. Gjort roligere 4. okt. 2026 (brugeren: "lidt for aggressiv med at ændre på tekst og opsætning, hver gang man svarer"; c8.4 var forbilledet): tavlen er ét ark, der står stille, med faste pladser til tallene foran stofferne, en klamme pr. par over og under skemaet (knapperne i trin 2, feltet i trin 3, elektronerne fra trin 4) og en række under hver side af pilen til ladning og O; skriften skifter kun én gang, når H⁺ og vand får plads, og et rigtigt svar får kun "Rigtigt."; den gamle c8.4 ligger i `arkiv/` |
| `kaliumpermanganat` | ja | `samling_c8.html` som c8.4 (26. sept. 2026, C8 omnummereret); ny, 26. sept. 2026, afløser c8.5 (brugerens ønske: "ekstraopgaver til redox-afstemning, shinet lidt op", opskrivningen stilladseret som brugerens tegning): Urglassene (ét glas med basisk permanganat som i den gamle: lidt sulfit giver grønt, mere sulfit brunt, svovlsyre næsten farveløst; den næste reaktion åbner først, når skemaet er afstemt, og eleven vælger manganstoffet ud fra farvekortet) og Flere reaktioner (14 med permanganat i surt, neutralt og basisk miljø og med indekstal, den første er Fe²⁺ fra tegningen). Afstemningen skrives i et hæfte på ternet papir: oxidationstal over atomerne, klammer under skemaet med gangetal og ↑ eller ↓ under den lange reaktionspil ("5 ↑1", "1 ↓5"), og rækkerne Ladning, H-atomer og O-atomer under siderne (vandet afstemmer H, O er kontrollen); ti små bidder med trinliste, en besked til hver typisk fejl og en lup, der viser elektronerne med elevens egne gangetal; uden Kemichael fra 9. okt. 2026; hint og svar er én kort sætning i opgavekortet, og knappen Læs mere åbner forklaringen i fuld skærm (brugerens ønske efter første test); den gamle c8.5 ligger i `arkiv/` |
| `korrosion` | ja | `samling_c8.html` som c8.6 (3. okt. 2026, brugerens bestilling: direkte i menuen); ny, 3. okt. 2026, bygget fra bunden om korrosion i tre faner: Rørene (to vandrør af kobber, jern eller zink skruet sammen; 20 år går, det mindst ædle rør tæres ved samlingen og får hul; luppen viser elektronerne gå fra det mindst ædle til det mest ædle; to ens rør eller en plastmuffe standser det; fra 5. okt. 2026 løber vandet fra venstre mod højre, og rækkefølgen betyder noget: kobberrøret først giver hul efter 10 år, jernrøret først efter 20, fordi vandet har kobberioner med, som luppen viser i målet Vandets retning), Skibet (skrog af jern og propel af bronze i havvand; eleven trækker klodser af zink, magnesium og kobber ned på skroget og sejler et år ad gangen; offeranoden svinder, kobber gør det værre, magnesium er væk efter halvandet år; ti år uden rust med færrest klodser) og Rusten (en jernplade med en dråbe helt tæt på og kontakterne Vand, Ilt og Salt; eleven afstemmer oxidationen, reduktionen, det samlede skema og vejen til rust, FeO(OH), på en tavle; partiklerne følger skemaerne, og salt giver tre gange så mange jernatomer pr. minut); farten er valgt, retningen kommer af E°; uden Kemichael, hjælpen i statuslinjen som `afstemning`; vandpytten og fisken er påskeæg; ikke at forveksle med forsøget `v2/superlab/jern_i_staaluld`, der er c8.5 |
| `pyrit_inaktiv` | nej | hed `sc8.7_pyrit` og var c8.7 i `samling_c8.html` nogle timer 5. okt. 2026; taget ud af menuen og `FEEDBACK_EMNER` og omdøbt samme dag (brugeren: virker fint, men er for indforstået til hjemmesiden, fordi den forudsætter museumsbesøget); senest tilføjet: C er givet i malakit, og eleven tæller atomerne i FeS₂ og O₂, før gangetallene findes; ny, 5. okt. 2026, bygget fra bunden ud fra arbejdsarket til Museo Geominero (studieturen til Madrid), men kun det, der handler om oxidationstal (opgave 3.2, 3.3, 4.2 og 4.3), i tre faner: Udstillingen (otte sten på hylder ordnet efter den negative ion som på museet: svovl, zinkblende, cinnober, pyrit, hematit, magnetit, gips og malakit; eleven skriver oxidationstallet over atomerne på stenens skilt med taster eller tastatur, magnetit er skrevet FeO·Fe₂O₃ med Fe +II og +III, og pyrit er til sidst: reglen for sulfid giver Fe +IV, men jern er +II, så S er −I; skiltet har stoffets danske navn, og et oxidationstal i navnet kommer først, når eleven har fundet det; de spanske navne og trappen i panelet blev taget ud samme dag efter brugerens første kig), Pyrit (arbejdsarkets skema for forvitringen er to redoxreaktioner i ét, så de afstemmes hver for sig i hæftet fra `kaliumpermanganat` med klammer under skemaet og ↑ og ↓ under pilen; ved klammen står ændringen for ét atom, tallet foran sulfat kommer først bagefter, og klammen har kun pilespids på produktsiden (brugerens ønsker 5. okt. 2026): først svovlet, FeS₂ + O₂ ⟶ Fe²⁺ + SO₄²⁻, så jernet, Fe²⁺ + O₂ ⟶ Fe(OH)₃; derefter ganges og lægges de sammen til 4 FeS₂ + 15 O₂ + 14 H₂O ⟶ 4 Fe(OH)₃ + 8 H₂SO₄, og fire spørgsmål om, hvad der oxideres og reduceres, pH og den røde farve i Río Tinto; tegningen af en klippe ved en bæk følger med: klart vand, surt og grønligt, rustrødt) og Ristning (zinkblende afstemmes, cinnober tjekkes med tre klammer og er afstemt, som det står, og SO₂ + H₂O er ikke en redoxreaktion); modellen kan have flere mærkede atomer i en formel, flere end to klammer, en klamme, der ender i et stof med atomer flere steder fra, og stoffer, der følger med uden at skifte; ingen lærred, alt er almindelige elementer; uden Kemichael, hjælpen i statuslinjen som `afstemning`; tre klik på pyrit er et påskeæg |
| `spil_million` | ja | `samling_c_spil.html` som nr. 2 (4. okt. 2026); ny, 3. okt. 2026, kategorien Spil; Kemi-Millionær, afløser `c_spil2_million.html` med de samme 70 fagord, 15 beløb, sikre trin ved 5 og 10, tre livliner (To væk, Spørg publikum, Nyt spørgsmål), Lås svaret, Stop og dansk og engelsk (`#en`); nyt: scenen er et tv-studie med lyskegler og ruder med spidse ender, svarene kommer frem ét ad gangen, lyset går ned, mens det låste svar venter, et forkert svar får at vide, hvad det valgte fagord passer til, stigen viser det sikrede beløb, spørgsmål, eleven ikke har set, kommer først, og rekorden huskes; alle lyde er lavet i koden (ingen musik fra tv-programmet), og brugerens to Suno-numre (`musik1.mp3` til spørgsmål 1 til 10, `musik3.mp3` til 11 til 15) spiller uafbrudt som baggrund, mens lydene træder tilbage; uden Kemichael, hjælpen i statuslinjen; sejrsskærmens titel Superkemiker er bevaret til escaperoommets segl 1; den gamle ligger i `kemi-c-filer/arkiv/c_spil_million_oldversion.html` |
| `spil_iontetris` | ja | `samling_c_spil.html` som nr. 6 (26. sept. 2026); ny, sept. 2026, kategorien Spil; Ion-Tetris, afløser `c_spil_iontetris.html` efter brugerens ønsker: ionerne er de syv tetrisbrikker, et neutralt salt smuldrer til pulver og forsvinder, og brikkerne ovenover falder (kædereaktioner); grå sten med fem felter (alle 18 pentominoer) forsvinder i fulde rækker; man vinder ved at lave alle saltene i panelet, og rekorden er tiden; plus blå og minus rød; tre sværhedsgrader (Let med K⁺ og Br⁻, Middel, Svær med sammensatte ioner); 3. okt. 2026 (brugerens ønske: lidt for svært, og uklart når flere slags ioner rører hinanden): plus og minus, der rører hinanden, får en gul ramme, der venter på resten af saltet, og andre ioner, der rører rammen, påvirkes ikke; saltet sprænger de stenfelter, det ligger op ad (`D.SPRAENG`, sat efter robottest); `musik.mp3` i mappen er baggrundsmusikken (brugerens nummer fra Suno, klippet til en løkke på 80 takter, originalen i `C:\NK_Undervisning\Iontetris-musik\`); den gamle ligger i `arkiv/` |
| `spil_jeopardy` | ja | `samling_c_spil.html` (nr. 3, i stedet for den gamle Ion-Tetris, 25. sept. 2026); ny, sept. 2026; Kemi-Jeopardy til tavlen, afløser PowerPoint-skabelonen; C (1.g) som standard, B med `#b`; egne spørgsmål som tekst; de originale lyde ligger kun i NK_Undervisning |
| `spil_kemikort` | ja | `samling_c_spil.html` som nr. 9 (30. sept. 2026); ny, 30. sept. 2026, kategorien Spil; flashcards til Kemi C i tre faner: Træn (ét kort ad gangen, eleven gætter selv, vender kortet og svarer, om han kunne det; et misset kort kommer igen i den samme runde, og de kort, der driller, står i panelet; retningen kan vendes), Vendespil (hvert kort bliver til to brikker med bagsiden op, 6, 8 eller 10 par, tid og fejl) og Parring (svarene trækkes over på forsiderne, sættet delt i runder på 4, 6 eller 8 par, uret løber gennem dem alle). Seks indbyggede sæt, ét pr. emneområde (`#grundstoffer`, `#ioner`, `#molekyler`, `#beregninger`, `#organisk`, `#syrebase-redox`, 168 kort i alt), og fanen kan komme med i linket (`#ioner&parring`). Knappen Mine sæt åbner sættet som tekst (én linje pr. kort, delt af lodret streg, tabulator eller semikolon, så et Quizlet-sæt kan sættes direkte ind) med fejl pr. linje, hent og gem fil, link med sættet i (`#kort=`) og en vejledning til AI; egne sæt og rekorder ligger i browseren. Uden Kemichael: hjælpen står i statuslinjen som i `afstemning`; syv vendinger af det samme kort er et påskeæg |
| `spil_lykkehjul` | ja | `samling_c_spil.html` som nr. 7 (26. sept. 2026); EscapeRoom er rykket til nr. 8; ny, sept. 2026, kategorien Spil; Kemi-Lykkehjulet til tavlen eller alene (`#alene`: 3 liv pr. runde, eleven skriver løsningen, rekord), afløser PowerPoint-skabelonen; Kemi B som standard, A og NF med `#a` og `#nf`, emnequizzer med fem runder (`#atom`, `#molekyler`, `#beregning`); quizzer som tekst med tavlerne vist undervejs, upload, eksport og link; de originale lyde ligger kun i NK_Undervisning |
| `spil_organiske_grupper` | ja | `samling_c_spil.html` som nr. 4 og `kemi-b-filer/samling_b4,5,6.html` som nr. 6 med `#b` (nr. 9 indtil 9. okt. 2026; i menuen fra 26. sept. 2026); ny, 25. sept. 2026, kategorien Spil; afløser `c_spil_organiske_grupper.html` (Kemi C, `index.html`) og `b_spil_organiske_grupper.html` (Kemi B, `index.html#b`) med de gamle spils balance tal for tal; molekylerne tegnes af `../molekylemotor/`, og gruppen, der afgør stofklassen, vises i spandens farve; forklaring til hver fejl; Stofgruppemester ved 14.000 point til escaperoommet; B har stadig den fælles top 10; de gamle ligger i `arkiv/` |
| `spil_pacman` | ja | `samling_c_spil.html` som nr. 1 (26. sept. 2026); ny, sept. 2026, kategorien Spil; Pacman Quiz, afløser `c_spil_pacman_emner.html` med samme labyrint, emner og sværhedsgrader (brugerens balance er bevaret tal for tal); hint til hvert forkert svar; Svær + Mix giver stadig Labyrintmester til escaperoommet; den gamle ligger i `arkiv/` |
| `spil_escaperoom` | ja | `kemi-c-filer/samling_c_spil.html` som spil nr. 8 (koden `spil.escaperoom`) fra 13. nov. 2026; den gamle ligger i `kemi-c-filer/arkiv/c_spil8_escaperoom_oldversion.html`, og Pacman Quiz' og Organiske gruppers selvtest læser seglene i den nye; ny, 12. nov. 2026, kategorien Spil, og bygget om 13. nov. 2026 efter brugerens første dom (skarpere billeder, bedre historie, tydeligt hvad man skal, bonusrute): Niller er låst inde bag fem sikkerhedsdøre; hvert rum er en lys scene med et opgavekort øverst, der altid siger næste trin, og tre trin i fast rækkefølge, hvor det første er et lille forsøg (dråbepladen, bland væsker, vej metallet, titrer); hvert trin er hakket i dele, der tjekkes for sig med hint og Vis svaret, og de løste trin giver cifrene til koden; hvert rum har en tydeligt mærket bonusrute med én svær opgave i samme tema, hvis guldkode åbner døren i stedet og giver en guldnøgle; fem guldnøgler åbner den gyldne dør med fire segl, der brydes med titlerne fra Kemi-Millionær, Syregalgen, Pacman Quiz og Organiske grupper og kun, hvis spillet er vundet i samme browser; hver sag har sit eget nummer og sine egne tal, der er robuste over for afrunding; uden Kemichael; selvtest ALT OK |
| `spil_raindrops` | nej | ny, 2. okt. 2026, kategorien Spil; Ionregn, rytmespil i Matrix-stil: ioner falder i fire baner og lander på slaget, eleven fanger dem i takt (D F J K eller tryk) og samler dem til neutrale ionforbindelser; niveau 1 viser målet som formel, niveau 2 som navn, niveau 3 er frit med bonus for 4 eller 5 ioner; al timing fra AudioContext, metronom uden lydfil, kalibrering, tempomåler til egne lydfiler; `Fast_music.mp3` går i 144 BPM og spilles i 140; alt, der kan skrues på, står i `js/config.js` |
| `spil_kemihammer` | ja | Spil nr. 10 (`spil.kemihammer`, 30. nov. 2026, brugeren: "Læg dem begge ud på passende steder"); ny, 30. nov. 2026, kategorien Spil; Kemihammeren: almen udgave af fane 1 i Syntesemester til de otte kapitler i Kemi C (brugeren: "ja byg den almene udgave"): kort dukker op i ni huller, og eleven slår dem, der hører til fagordet på båndet; 6-7 niveauer pr. kapitel med stjerne og en rekordudgave; `#k1` til `#k8`; uden Kemichael; 2. dec. 2026 fanen Fagord til alle kapitler i C og B; 11. dec. 2026 er fanen Fagord og bogens fagordsflise taget ud igen (brugeren: "Den egner sig faktisk ikke så godt til fagord i den simple form"), 17 af 52 niveauer taget ud ("færre kategorier ... kun der hvor man træner noget"; tilbage er dem, hvor kortet afgøres med det, eleven ved), Lynhurtig fjernet fra standard og Start på niveaukortet låst i 2 s, så kortet kan læses; samme dag automatisk skift Fra eller 5 s, rekorden i Hurtig med 2,4 s mellem målene i blandet bunke, navnet til top 10 skrives på slutkortet; menuen (uden #) åbner kapitel 1; selvtest ALT OK (75) |
| `spil_bundfald` | nej | ny, 27. nov. 2026, kategorien Spil; Bundfald: forklaringer på fagord synker ned gennem et bægerglas, eleven skriver fagordet, før de når bunden; et rigtigt svar danner farvet bundfald, og en forklaring på bunden gør væsken mere uklar (femte gang slutter spillet; 30. nov. 2026 efter Niels' dom); fagordene kommer fra flisen Bundfald på Kemibogens fagordslister (`#kort=`, samme sæt som Kort og godt), fra bogens lister for C og B i `js/fagord.js` (lavet af `_lav_fagord.py`; `#b`, `#c4`, `#tema-klima`) eller som egen tekst; tre tempoer, kortet står stille i 2 sekunder, ordbank slås til og fra undervejs, stavefejl, bøjninger og andre ord for det samme (`js/synonymer.js`) godtages; uden Kemichael; selvtest ALT OK |
| `syntesemester` | ja | B4 nr. 7 med koden `b4.8` (30. nov. 2026, brugeren: "Bare sæt det i menuen"; nr. 7, fordi det hører til bogens B4.7, og Organiske grupper beholder koden `b4.7` som nr. 8); hed `sc_spil_syntesemester` indtil da; ny, 27. nov. 2026; Syntesemester: konkurrencespil i tre lag med hver sin top 10 (lag 1 Grupperne: slå molekylerne med den rigtige gruppe eller egenskab i ni huller; fra 30. nov. 2026 en standardudgave med ti niveauer, fire hastigheder og stjerne og en rekordudgave på tid; lag 2 Reaktionerne: produktet, reagenset over pilen, reaktionstypen eller udgangsstoffet, ingen tid, tre liv, de forkerte svar er typiske fejl med forklaring; lag 3 Syntesen: lav målet ud fra hylden med ni reagenskort, point efter den korteste vej, som `js/rute.js` regner); reaktionerne er regler på grafen i `js/reaktioner.js` efter syntesekortet i B4.7, og molekylemotoren navngiver produkterne; uden Kemichael; selvtest ALT OK |
| `spil_syregalgen` | ja | `samling_c_spil.html` som nr. 5 og `Historie/samling_2.3_ideologier.html` som 2.3.6 med `#historie` (26. sept. 2026); ny, sept. 2026, kategorien Spil; afløser `c_spil_hangman.html` og historiens `2.3.6_syregalgen_ideologier.html` med ét spil og to ordlister (`#historie`); træningsområder efter kapitel (C1 til C8, fx `#c3`), 196 kemiord, ledetråd ved det sidste skridt, klassekammerat på en planke over et kar med pH-meter og en tønde med 1 M HCl, der løber i karret (3. okt. 2026); Kemichael kommer kun efter et plask (brugerens valg, ingen præsentation); Syreimmun til escaperoommet er bevaret; de gamle ligger i `arkiv/` |
| `tegnebraet` | ja | `samling_c4.html` som c4.3 (den ledige plads); et værktøj til rapporter, ikke en superanimation om ét begreb; var fane 1 i sc4.2 og fik sin egen side 25. sept. 2026 (brugerens ønske); tegner molekyler som i bogen og giver navn, stofklasse, formel og molarmasse, også for alkoholer, aldehyder, ketoner, carboxylsyrer, estre, amider, aminer og ethere; de mest almindelige trivialnavne i parentes (ethansyre (eddikesyre)), de fleste kan skrives i feltet; kopiér eller gem billedet til rapporten; fra 25. sept. også grupper med ét klik, ladninger og carboxylat-ioner (ethanoat, CH₃COO⁻), Pæn tegning, Spejlvend, Kopiér/Indsæt og Åbn tegning (en gemt SVG); også i `kemi-b-filer/samling_b4,5,6.html` som knap 8; motoren ligger i `../molekylemotor/` |

## Fælles krav

`REGELSAET.md` (R1-R25 og tjeklisten, 1. dec. 2026) vinder, hvor det siger noget andet end dette afsnit.

**Den fælles motor (1. dec. 2026).** En fane uden panel bygges på `faelles/opgavemotor.js` og `.css` (opgaverækken, kortet med stort spørgsmål, ✓ Rigtigt og Næste, flyveren, låsen, Fri leg, Nye tal og en scene i fast mål 1200 x 400, der skaleres som én helhed). Fanen leverer kun sin scene og sine opgaver. En highscore (R26) er et trin af typen "spil" og ligger i `faelles/highscore.js`. Mønster: `koncentration`. Fra 5. dec. 2026 (T28b): ekstraopgaver (`frivillig: true`, låst til de obligatoriske er klaret, R14), highscoren på sin egen fane (`spilfane: true`) med Spil på tid og Øv uden tid (R26), slutfejringen (`NK.Opgavemotor.slut({...})` i `app.js`, R30) og knappen Nulstil alt, som motoren selv sætter ind i toplinjen (R31). Er der ikke plads til fanerne i toplinjen, rykker motoren dem tættere sammen (klassen `om-trang`), og lange fanenavne går over to linjer (`om-trang2`). Highscorefanen hedder "Highscore". Mønster: `koncentration` (fra T28c, 5. dec. 2026, hvor alle 12 motoranimationer kom på højde; se rækkefølgen i `REGELSAET.md`). `faelles/_selvtest_t28.js` er et fælles udviklerværktøj, som selvtestene bruger til at tjekke R14, R26, R30 og R31.

**Det fælles løft (1. dec. 2026).** Ældre animationer får stort spørgsmål og stort "✓ Rigtigt" med `<body class="papirkort stort">` (`faelles/papirkort.css`) og tåler zoom med `faelles/skala.js` (musen og målene skal deles med `NK_SKALA`). Prøvet i `sc2.1`, `sc3.3` (begge dele) og `sb5.2` (kun zoom, `data-h="740"`; det store spørgsmål kræver mere plads til kortet på fane 1). Spørg Niels, før det rulles ud til flere.

**Papirkortet (brugerens valg 3. nov. 2026).** Scenekortet er et lyst ark med
mørk tekst og skriften Lexend, som tavlen nedenunder. Kun det valgte svar har
farve, der er ingen versaler og intet, der pulserer, Indsend svar er
hovedknappen, og Giv et hint er en stille knap med gul kant. Etiketten
(Opgave 2, Spørgsmål, Lag 1 af 2) er en indlejret overskrift foran teksten:
samme størrelse, halvfed og mørkegul (brugeren samme dag: en lille etiket med
streg under lignede en overskrift over en større overskrift, som ikke fandtes).
Spørgsmålet (sætningen med ?) står halvfedt, mens resten står i almindelig
skrift i samme størrelse. Efter et rigtigt svar bliver kortet på
spørgsmålet: svaret bliver grønt, dér hvor eleven klikkede, de andre svar
tones ned, forklaringen står under svarene, og knappen, der fører videre,
står, hvor Indsend svar stod. Rosen til et svar står aldrig under det næste
spørgsmål (brugeren: "det er faktisk lidt stressende at opgaverne skifter så
hurtigt").

Udseendet og skriften ligger ét sted: `faelles/papirkort.css` (indlæses efter
`css/stil.css`, og `<body class="papirkort">` slår den til), `faelles/papirkort.js`
(`NK.Papir.tekst` gør spørgsmålet halvfedt, `NK.Papir.bliv` laver rækken med
forklaringen og knappen Næste) og Lexend i `faelles/lexend/` (SIL OFL, se
`OFL.txt`; ligger på siden selv, så elevernes browser ikke henter noget hos
Google). En animation uden klassen ser ud som før. At kortet bliver på
spørgsmålet, gøres i animationens egen `fane.js`. Prøverne er `isomerjagten`
(`visKort`, `groen.spm`), `staerke_og_svage_syrer` (`blivHTML`, og
Indsend svar er kommet til: svarene vælger kun) og `byg_figuren_c1` (kun
udseendet). Kortet skal stadig kunne være i `kortZone()`: selvtesten måler
det, og på lave skærme er kortet tættere. Brugeren godkendte prøverne samme
dag, og alle 27 animationer med scenekortet har det nu: de 13 byg figuren,
sb2.4, sb3.1, sb3.3, sb4.3, sb4.4, sb4.8, sb4.9, sb8.6, sc3.1, sc4.4, sc5.11,
sc5.12, sc6.1 og sc7.5 (hver med et afsnit om papirkortet i sin README). Hvor
svarknapper bedømte ved klik, er Indsend svar kommet til, og Start forfra er
taget af kortets grønne knap. Også sb4.3 fane 3 bliver på spørgsmålet
(brugerens valg samme aften, der afløste løsningen med rigtigt på tavlen);
svaret kommer ind på tavlen og lyser grønt, når eleven trykker Næste. sc2.4 fik papirkortet som
tekstboks 4. nov. 2026, da brugeren bad om opgaveteksten inde i scenen (se
dens README under "Tekstboksen og opslaget").

**Alle aktive animationer har papirkortet (4.-6. nov. 2026).** Brugeren 4. nov.:
"Animationer som ikke er aktive skal ikke have papirkortet, men alle aktive skal."
Aktiv betyder, at en samlingsfil i C- eller B-panelet linker til mappen. De 45
aktive, der havde opgavekortet i panelet eller en statuslinje nederst, er bygget om
4.-6. nov.: sb1.1, sb1.4, sb2.1, sb2.3, sb3.2 (kun fane 4, de andre er værktøjer),
sb4.5, sb4.6, sb4.7, sb9.1, sb9.3, sb9.4, sc1.1, sc1.2, sc1.4, sc2.1, sc2.2, sc2.3,
sc3.2, sc3.3, sc3.4, sc3.5, sc4.1, sc4.2, sc4.6, sc5.1 til sc5.10, sc6.2, sc6.3,
sc7.1 til sc7.4, sc8.1, sc8.2 og sc8.4 til sc8.6 (hver med afsnittet "Papirkortet
(6. nov. 2026)" i sin README). Faner uden opgaver (ren udforskning eller spil på
tid) har intet kort. Spillene (`spil_*`) og tegnebrættet har ikke kortet; det
afgør brugeren. Inaktive (sb2.0, sb4.9, sc5.11, sc7.5, pyrit og `_inaktiv`) er ikke
ændret af den grund.

**Molekylenavne (6. nov. 2026).** Brugeren: "O₂ er altid dioxygen overalt.. i
animationer". Når stoffet menes, står der dioxygen, dihydrogen, dinitrogen,
dichlor, dibrom, diiod og difluor, også på figurer, etiketter og i spil; grundstof-
og atomnavnet bliver om atomer, oxidationstal, afstemning, spændingsrækken og
navneled. "Ilt", "brint" og "kvælstof" om stoffet er også rettet (fx sc5.8 og
sc8.6); kun faste navne på andre stoffer bliver (kulilte, brintoverilte,
svovlbrinte, bromvand, Klorin).

**1. Selvbærende.** Eleven lærer ved at gøre, ikke ved at læse.

* Rundvisningen bag `?` peger på ét element ad gangen på den fane, man står på.
* Hints hører til den konkrete opgave og vises, når eleven sidder fast. Teorien
  ligger bag en knap og åbner aldrig af sig selv.
* Eleven gør selv det, der skal læres: vælger, forudsiger, noterer og regner.
  Valget kommer gerne før forklaringen, så fejlen bliver det, der lærer noget.
* I opgaver og quiz er de forkerte svarmuligheder de fejl, elever faktisk laver.
  Forklaringen kommer også ved et rigtigt svar, og et forkert svar giver et hint,
  der passer til fejlen.

**2. Brugervenlig.** Den skal kunne bruges, uden at man har læst noget.

* Det, der kan bruges, reagerer på musen, og målet lyser op, mens noget holdes.
* Eleverne klikker, før de læser (brugeren 9. oktober 2026). Skal eleven gætte
  eller stille en hypotese, før forsøget begynder, står gættet stort midt i
  scenen over forsøget, ikke kun i panelet: en kort indledning, selve
  spørgsmålet med stor skrift og svarene som tre store knapper. Kortet er det
  eneste fyldte gule på skærmen (hintknappen er væk imens), det,
  der først skal bruges bagefter, er skjult, og et klik på forsøget før gættet
  får kortet til at blinke. Det, eleven skal gøre bagefter, og spørgsmålene
  med deres svar står samme sted (brugeren samme dag: "her ser jeg gerne samme
  placering igen"); pladsen til kortet er sat af over lupperne, så intet
  flytter sig, og panelet har intet opgavekort. Når svaret er rigtigt, bliver
  kortet grønt og viser svaret, forklaringen og knappen Næste opgave (brugeren
  samme dag: forklaringen blev overset nede i statuslinjen). Al tekst er samlet
  over animationen (brugeren samme dag: "der sidder stadig noget tekst fast
  nede i bunden"): hint, forklaringen til et forkert svar og hintknappen sidder
  i kortets nederste række, og der er ingen statuslinje nederst i scenen.
  Mønster: `staerke_og_svage_syrer` (`kortHTML`,
  `slutNu`, `kortZone` og `gaetBlink` i `js/fane.js`, afsnittet om
  scenekortet i `css/stil.css`). `koncentration` fane 1 og 2 har
  samme kort (brugeren 9. oktober 2026: spørgsmålet stod ude i siden, og
  eleverne kigger ikke af sig selv derud): også en opgave uden gæt og et
  spørgsmål med svar står på kortet i scenen, og panelet har kun tal og
  opgaveliste. Dér bygger fanen kortet af `kortData()`, og svarene har ingen
  bogstaver foran, fordi glassene hedder A, B og C.
* Forsøget er låst, til opgaven står der (brugeren 9. oktober 2026: "nogle
  gange er det muligt at starte animationen inden man har fået spørgsmålet").
  Eleven kan kun sætte noget i gang i scenen, mens kortet viser et forsøg, og
  kun det, opgaven beder om. Under et gæt, et spørgsmål og en forklaring med
  knappen Næste sker der intet ved et klik på forsøget: kortet (eller dets
  grønne knap) blinker, og knapper, der ikke hører til opgaven, er skjult.
  At se nærmere på det, der allerede er fremme, er altid i orden. Mønster:
  `iForsoeg`, `spaer` og `kortBlink` i `staerke_og_svage_syrer/js/fane.js`
  og afsnit 9 i dens selvtest, der prøver låsen i alle dele af alle mål.
* Teksten står øverst i midten, og intet løses ved tilfældige klik (brugeren
  24. oktober 2026, "husk dette": "Der er et generelt problem med mange
  animationer med at teksten står i højre hjørne, hvor læserens øjne ikke
  naturligt falder. Teksten skal i stedet stå meget tydeligt øverst i midten,
  og man skal sjældent kunne løse opgaver ved tilfældigt at klikke på slidere
  og knapper. Der skal som minimum være et indsend svar"). Det gælder alt,
  der bygges eller rettes: opgaven og spørgsmålet står på kortet øverst midt
  i scenen, aldrig i panelets hjørne. En skyder, et termometer eller en
  kontakt må aldrig løse en opgave af sig selv, når den rammer det rigtige;
  eleven stiller den og trykker **Indsend svar**, og først da bedømmes
  svaret. Svarknapper på et spørgsmål vælger kun; Indsend svar sender ind.
  Knappen er grå, til der er noget at sende, viser det, der sendes (fx
  "Indsend svar: 78 °C"), og banker, når der er. Gør tilfældige klik dyre:
  flere rigtige svar ("vælg alle, der passer"), en stjerne kun for første
  forsøg, og et forkert svar giver en forklaring, der siger, hvad eleven
  kan se i scenen. Et gæt er gratis og virker med det samme. Mønster:
  `intermolekylaere_bindinger` (`indsendKlik`, `kanSendes`,
  `visIndsend` og `spmFejl` i `js/fane.js`, `D.tempFejl` i `js/data.js`) og
  afsnit 4 til 6 i dens selvtest. Brugeren bad om ombygningen i sb4.4; de
  andre animationer med samme svaghed rettes, når de er på bordet, eller
  når brugeren siger til.
* Skal eleven klikke på en ting i scenen, hjælper et gult skilt ved tingen
  med, hvad et klik gør ("Hold nede: vand"), mere end en lille pil eller en
  linje i panelet (en elevs ønske 6. oktober 2026). I `koncentration`
  fane 1 følger skiltene det, der mangler, bliver stående, til trinnet er
  gjort, og kan selv klikkes (`mangler` og `skilteNu` i `js/sim_kar.js`,
  `T.skilt` i `js/tegning.js`); `staaluld` har samme slags skilt. Det
  er et mønster, ikke en regel for alle: spørg brugeren, før det rulles ud.
* Det, der er fremhævet i figuren, er det, der spørges om (brugeren 10. oktober
  2026 om `organiske_navne`: hovedkæden, eleven lige havde fundet, var
  fremhævet, mens kortet spurgte om den funktionelle gruppe, og "det vil
  forvirre den svage elev, der tror highlightet har noget med det aktuelle
  spørgsmål at gøre. Det er jo fint nok at ens svar bliver highlightet, men det
  må gerne være tydeligt ud fra figuren hvad der bliver spurgt om"). Dér har
  den del, spørgsmålet handler om, gul baggrund, mens spørgsmålet står på
  kortet, og et svar får kun farvede streger; den farvede baggrund kommer
  først, når opgaven er løst. Mønster: `om` i dens `js/kemi.js`, `fokusNu` i
  `js/sim_navn.js` og afsnittet om det gule i dens selvtest. Brugeren bad om
  det i den ene animation; at det også bør gælde andre trinvise opgaver, er
  en tolkning: spørg, før det rulles ud til animationer, der ikke er på bordet.
* Partikler på mikroniveau har stoffets form (brugeren 9. oktober 2026: Cl⁻ er
  ikke aflang, det er CH₃COOH): en ion af ét atom er en kugle, et aflangt
  molekyle er aflangt, og det, der flytter (her hydronen), kan ses på
  molekylet. Signaturen er store mærker med tegnet og formlen, ikke en lille
  linje. Mønster: `FORM` i `staerke_og_svage_syrer/js/lup.js` og
  `T.signatur` i dens `js/tegning.js`.
* Fejl blokeres ikke, når det kan undgås. De får en konsekvens eller en forklaring.
* Tastaturgenveje og direkte links til faner (`index.html#salt`). Den virker, når
  den åbnes direkte fra harddisken.

**3. Overskuelig.** Én idé pr. mappe.

* Samme ramme hver gang: en toplinje med titel og knapper og en scene med kortet øverst. Et panel
  er der kun, når fanen har flere end 10 opgaver (`REGELSAET.md` R2).
* Hver fane og hvert trin har én pointe, og det hele handler om det samme spørgsmål.

**4. Skarp.** Pointen kan siges i én sætning.

* Det, der ikke lærer noget, skæres væk, også når det er rigtigt.
* Korte sætninger. Ingen tankestreger og intet talesprog. Ladning ±1 skrives som
  + og −, aldrig 1+ og 1−.
* Lidt tekst på kortet (brugeren 9. oktober 2026: "stadig en smule for meget
  tekst"). Sig det ene, eleven skal gøre eller forstå, og gentag ikke kortet i
  en linje under det. Grænserne i `staerke_og_svage_syrer`, som dens
  selvtest tæller: et spørgsmål højst 105 tegn, et svar 34, et forsøg 95, et
  hint 100, forklaringen til et forkert svar 110 og til det rigtige 160. Kort
  må ikke blive indforstået: navnet på tingen bliver i teksten.
* Intet er indforstået (brugeren 9. oktober 2026: "Hvad er også her? Vær mere
  skarp i sproget, så eleverne ikke skal gætte hvad du mener"). Hver tekst
  nævner selv det glas, det stof og den lup, den handler om, og bruger ikke
  "her", "den" eller "nu" om noget, der stod i en tidligere tekst. Det, teksten
  henviser til, får en gul ring i scenen. Mønster: `om` i
  `staerke_og_svage_syrer/js/data.js`, `omNu` i dens `js/fane.js` og
  påstanden "intet er indforstået" i dens selvtest.

**5. Teoretisk velfunderet.** Modellen er ikke pynt.

* Det, eleven ser, er regnet af modellen. pH følger af ladningsbalancen i `sb3.2`.
  Det makroskopiske, partikelniveauet og symbolerne hænger sammen.
* Tallene har en kilde: Databogen, tabelværdier, rigtige kernemasser.
* Forenklinger er valgt med vilje, passer til niveauet og står i animationens README.

**6. Gerne lidt humoristisk.** Humoren gør det sjovt at blive og prøve igen, men
den må aldrig stå i vejen for pointen.

* Påskeæg belønner nysgerrighed.
* Kemichael er venlig i det, han gør, og sarkastisk i det, han siger. Sarkasmen
  rammer handlingen, aldrig eleven, og han forklarer ikke teori. Se
  `../v2/kemichael/README.md`.

## Sådan er en superanimation skruet sammen

* Op til fire faner om det samme spørgsmål, hver med sin pointe. Fanerne kan gå
  fra hverdag til kemi (`sb2.0`: trafikken over Lillebælt, rensdyr, torvet, N₂O₄)
  eller fra at bygge til at spille (`sc1.1`).
* Det, eleven har valgt, følger med fra fane til fane: saltet i `sc2.1`,
  opstillingen i `sb3.2`.
* Opgaver, et spil eller en ukendt prøve tjekker forståelsen, gerne i sidste fane.
* Hver fane er et objekt med `tilpas()`, `opdater(dt)`, `tegn()` og `nulstil()`, og
  kun den aktive fane kører. Kemien og tallene ligger for sig selv, adskilt fra
  tegningen.
* Mønster at læse først: `atombygger` og `titreringssimulator`.

## Kemichael

Kemichael præsenterer ikke fanerne. Brugeren fjernede reglen om, at han
præsenterer hvert rum, den 27. september 2026, fordi præsentationerne ofte blev
indforståede. De ældre superanimationer har stadig deres præsentation bag
knapperne Start præsentation og Nej tak; fra 4. nov. 2026 bruger de alle den
fælles præsentation med Næste og Spring præsentationen over (se nedenfor).

* **Ingen Kemichael ved katederet** (brugerens valg 9. oktober 2026: Kemichael
  hører primært til i laboratoriet, måske med et lille cameo hist og pist, og
  den siddende Kemichael bidrog ikke med nok). Den rolige Kemichael, der sad ved et kateder nederst i
  scenen (`NK.RoligLaerer`), er taget ud af de ti animationer, der havde ham:
  `sc5.3`, `sc5.5`, `sc5.6`, `sc5.7`, `sc5.10`, `sc5.11`, `sc6.1`, `sc6.2`,
  `sc8.2` og `sc8.5`. Nye superanimationer får ham ikke. Et cameo (et
  påskeæg som i `lightergas`) er i orden, når brugeren beder om det.
* **Hjælpen er en gul hintknap**, så eleven altid kan hjælpe sig selv
  (samme dag). Giv hint er fyldt gul (`.knap.hjaelp`), Vis svaret kun et gult
  omrids (`.svar`), og efter et forkert svar lyser knappen stille op
  (`.peg`), til den er brugt. Hintet og svaret står i linjen i opgavekortet
  lige over knappen, eller i arbejdsfeltet i scenen, hvor animationen har
  sådan et (`sc8.2`). Næste skridt, fejl og ros står samme sted. Mønster:
  `visKnap`, `besked` og `hjaelpVis` i `maengdeberegning/js/fane.js` og
  afsnittet HJAELPEKNAPPEN i dens `css/stil.css`.
* I `lightergas` og `spil_syregalgen` er han der ikke; han kommer kun
  ind, når forsøget går helt galt i et påskeæg.
* I `afstemning` er han slet ikke med (brugerens valg 30. september
  2026: "Michaels hint er det svageste led. Måske skal vi bare fjerne ham
  helt"). Hjælpen ligger i stedet i en **statuslinje** nederst i scenen med
  den ene knap i samme linje, og hintet er en trappe på tre trin, der hver
  giver ét skridt mere. Det er ikke en ny regel for de andre animationer, men
  mønsteret at læse, hvis en superanimation skal klare sig uden lærer.
* I `redoxafstemning` er han også taget helt ud (brugerens valg 3.
  oktober 2026). Hjælpen var i forvejen en knap og en besked på tavlen, så
  kun præsentationen, rosen og påskeægget forsvandt.
* I `staaluld` er han taget helt ud 5. oktober 2026 (brugerens ønske:
  "få michael helt ud af animationen, men behold en mulighed for at få
  hints"). Hintene er de samme; de står i en statuslinje nederst i scenen
  på fane 1 og lige under det felt, eleven skriver i, på fane 2.

### Når han præsenterer, og hvornår han kommer ind (4. nov. 2026)

Brugerens regler 4. november 2026, skrevet ud i `kemichael/README.md`
under "Brugerens regler fra 4. november 2026". De gælder alle
superanimationer med Kemichael:

* **Han taler altid formelt**: letforståeligt og skarpt skriftsprog i
  du-form som i Kemibogens kapitel 1, i hele sætninger. Det gælder
  præsentationen, rosen, påskeæggene, kaffen og prik.
* **Præsentationen siger mere ad gangen**: to til fire trin pr. fane med to
  til fire sætninger i hvert. Taleboblen har to knapper, "Næste" og "Spring
  præsentationen over", og han går aldrig videre på tid. Det, han peger
  på, får en gul ramme, der blinker. Koden er fælles:
  `kemichael/praesentation.js` og `kemichael/praesentation.css`
  (`NK.Praesentation.trin`, `kobl`, `pakInd` og `selvtest`). Mønster:
  `spaendingsraekken`.
* **Han kommer sjældent ind af sig selv**: kun når en hel fane eller hele
  animationen er gennemført, når eleven gør noget vildt (et påskeæg), eller
  når han har noget sjovt at sige (højst én gang pr. fane). Ikke ros til
  enkelte svar, niveauer undervejs eller stribler, ikke kommentarer til
  forkerte svar og ikke besøg på tid. Kaffen og prik er elevens eget valg.

### Fotos af rum og udstyr (19. dec. 2026)

Niels valgte fotostilen ("Ja wauvv!!!"). Udstyret er fotos fra ChatGPT, lavet fra bunden og aldrig med den gamle
tegning som forlæg, og koden retter sig efter fotoets mål. Glas fotograferes på ensfarvet baggrund og gøres
gennemsigtigt, og væsker, tal og streger tegnes af koden. Opskriften, alle originalerne og et sæt færdigt udstyr
(`kit/`) ligger i `~/NK_Undervisning/animationsforslag/loeft-19-dec/`.

* `faelles/fotorum.js` er rummet bag bordet: laboratoriet, eller køkkenet med `data-rum="koekken"` på script-linjen.
  Filen indlæses før motoren; så bruger `faelles/opgavemotor.js` den selv. Animationer uden motoren kalder
  `NK.Fotorum.tegn(ctx, W, H, bordY)`. Skyggen under en ting er `NK.Fotorum.skygge(ctx, x, y, bredde)`.
* `faelles/fotokammer.js` er varme- og kølekammeret med glas, balloner, termometer, vandbad, hylde og stativ
  (`kogepunkt` og `intermolekylaere_bindinger`).

## Fælles opbygning

* **Mappe:** en ny superanimation lægges her i `superanimationer/`. Stier ud af
  mappen har to niveauer: Kemichael hentes fra `../../v2/kemichael/`.
* **Navn:** `s`, niveau, kapitel og nummer og et kort navn uden æ, ø og å, fx
  `saltbygger`. Nummeret er emnet i samlingen (`samling_c2.html`).
  Efter omnummereringen 26. sept. 2026 passer det ikke for tre mapper, som ikke
  er omdøbt: `fedtstoffer` er nr. 5 i C4 (nr. 4 indtil 9. okt. 2026),
  `redoxafstemning` er c8.3 og `kaliumpermanganat` er c8.4.
* **Kapitel 8 omnummereret 13. nov. 2026** (brugeren: "omdøb mapperne, så det passer
  med knapperne"), da Redoxreaktioner blev knap 1 i C8. Mapperne er flyttet med `git mv`,
  og alle hele mappenavne er rettet i hjemmesiden, Kemibogens kilder (afsnit 8.2 til
  8.4, temaer, slides, `stil/fagord.html`) og hukommelsen. Link-koderne (`data-emne`)
  er de samme, så `?emne=c8.1` åbner stadig Spændingsrækken. Bogen på kemibogen.dk
  linker til de gamle adresser, til den lægges ud igen. Nøglerne i browserens lager
  (`nk-sc8.0-...`, `nk-sc8.1-...`) er ikke ændret, så elevernes fremskridt bliver, og
  ingen nøgle deles af to animationer.

  | Før | Nu | Knap i C8 |
  |:--|:--|:--|
  | `sc8.0_redoxreaktioner` | `redoxreaktioner` | 1 (koden `c8.redox`) |
  | `sc8.1_spaendingsraekken` | `spaendingsraekken` | 2 (`c8.1`) |
  | `sc8.2_oxidationstal` | `oxidationstal` | 3 (`c8.2`) |
  | `sc8.3_redoxafstemning` | `redoxafstemning` | 4 (`c8.3`) |
  | `sc8.4_kaliumpermanganat` | `kaliumpermanganat` | 5 (`c8.4`) |
  | `v2/superlab/jern_i_staaluld` | uændret (frosset) | 6 (`c8.5`) |
  | `sc8.6_korrosion` | `korrosion` | 7 (`c8.6`) |
  | `sc8.7_byg_figuren` | `byg_figuren_c8` | Byg figuren-panelet (`c8.byg`); flyttet, fordi korrosion fik 8.7 |
* **Byttet 16. okt. 2026:** organisk kemi blev kapitel 4 i Kemibogen C og i menuen, mængdeberegning kapitel 5 og
  koncentration kapitel 6 (Niels: den rene løsning, "skidt med broken links"). Mapperne, samlingsfilerne,
  arkivets filer og link-koderne er omdøbt: gamle `sc6.x` er nu `sc4.x`, gamle `sc4.x` er `sc5.x`, og gamle
  `sc5.x` er `sc6.x` (`c6.addition` er `c4.addition`). Samme dag blev også de frosne forsøg omdøbt, så de
  hedder `v2/superlab/substitution` og `fedt_i_chips` (knap 7 og 8 i C4), og nøglerne i browserens
  lager følger mapperne (`nk-sc5.1-...` i `molarmasse`). Niels: de frosne forsøg "må gerne" ændres, og
  elevernes gamle rekorder må nulstilles. Ingen ny nøgle hedder det samme som en gammel fra en anden animation,
  så gamle data bliver blot liggende ubrugt. Udviklingskopien i `NK_Undervisning/virtuelt_laboratorium` er ikke
  omdøbt (den holdes ikke i takt med denne mappe).
* **Link-koderne i C5** følger heller ikke numrene fra 23. okt. 2026: `et_mol` kom ind som nr. 3 med koden
  `c5.mol`, og knapperne efter den (nu nr. 4 til 11) beholdt koderne c5.3 til c5.10. Mapperne er ikke omdøbt.
* **Link-koderne i C4** (`data-emne`) følger ikke længere numrene: da
  `addition_og_plastik` kom ind som nr. 4 den 9. okt. 2026, rykkede de
  fire knapper efter den et nummer, men beholdt koderne c4.4 til c4.7, og den
  nye fik koden `c4.addition`. Så åbner delte links stadig det samme.
* **Indgang:** `index.html`. Ingen `fetch` og ingen moduler, så den virker fra
  harddisken. Mappen henter kun filer inde fra sig selv, bortset fra Kemichael og, for
  `sc4.2`, `tegnebraet`, `spil_organiske_grupper`, `navngivning`, `isomerjagten`, `oxidation_af_alkoholer`, `organisk_syntese`, `spejlbilledeisomeri`, `organiske_navne` og `estersyntese`, motoren i `../../molekylemotor/`.
* **Filer:** `css/stil.css`, `js/` delt efter ansvar og `sprites/` med SVG.
* **README.md** i hver mappe: hvad den viser, filerne, hvad man kan rette i,
  forenklingerne og linjen til menuen.
* **`_selvtest.html`** tjekker det, man ikke kan se på et skærmbillede: at modellen
  rammer tabelværdierne, at forløbet kan gennemføres, og at sproget overholder
  reglerne. Filer, der begynder med `_`, er udviklerværktøj og indgår ikke i
  animationen.
* **Menuen:** en ny animation ligger kun i sin mappe, til brugeren siger til. Først
  da kommer den i menuen med én linje i `animationer/panel/menu.js` (feedbacklisten
  følger med af sig selv), og kolonnen "I menuen" i oversigten rettes.

## Tjekliste før menuen

- [ ] Det er en superanimation, ikke et forsøg forklædt som en.
- [ ] Pointen kan siges i én sætning.
- [ ] Er den en afløser: de elementer, der var værd at beholde, er med.
- [ ] Udvidelserne tjener det samme spørgsmål.
- [ ] En elev, der ikke har fået emnet gennemgået, kommer i gang uden hjælp.
- [ ] Eleven gør selv det, der skal læres.
- [ ] Fejl giver en konsekvens eller en forklaring, ikke en blokering.
- [ ] Det, eleven ser, er regnet af modellen, og tallene har en kilde.
- [ ] Forenklingerne er valgt med vilje og står i mappens README.
- [ ] Quizzens forkerte svar er de fejl, elever faktisk laver.
- [ ] Sproget er kort og uden tankestreger, talesprog og 1+/1−.
- [ ] Humoren rammer handlingen, aldrig eleven.
- [ ] Kemichael blander sig ikke: han taler kun ved hint og svar og højst med én kort introduktion fra sit hjørne.
- [ ] Præsenterer eller introducerer han: skarpe linjer om brugen uden vittigheder, det, han peger på, blinker, og eleven trykker Næste.
- [ ] `_selvtest.html` er grøn, og siden virker fra harddisken.
- [ ] Brugeren har sagt, at den skal i menuen.

## Til den, der koder

Afgør først, om opgaven er en superanimation eller en superlab-animation. Er det
en superlab-animation, hører den ikke til i denne mappe. Læs README i mønsteret,
før du begynder. Reglerne i `CLAUDE.md` i roden af repoet gælder også her.
