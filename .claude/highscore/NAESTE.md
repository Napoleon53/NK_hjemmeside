# Spil, der venter på at komme i highscore-scriptet

Niels lægger en ny version af scriptet op, når flere spil er klar. Når det skal ske: skriv
linjerne ind i `SPIL` i `highscore.gs`, byg `OPDATERING.html` igen, og slet dem her.

## Udrullet (30. nov. 2026)

sb3.4 (2 lister), sb3.5 (2), Syntesemester (3) og Kemihammeren (9) er skrevet ind i
`highscore.gs`, og `OPDATERING.html` er bygget med dem (26 lister i alt). Niels udrullede 30. nov.; alle 26 svarer.
Spillene viser selv listerne, når scriptet kender dem.

## Udrullet (10. dec. 2026)

Niels: "Lad os tage highscorelisten nu." Alle 23 ventende lister er skrevet ind i `highscore.gs`
(Kemihammerens fagord 16, sc6.1, sc6.2, sc6.3, sb4.4-typer, ioner, alkoholer_og_syrer og
vand_eller_heptan), i alt 49. `OPDATERING.html` er bygget med dem, og koden i den er tjekket mod
scriptet; stubtesten (falsk regneark) er ALT OK. Niels udrullede samme aften; alle 49 svarer med GET (de nye med tomme lister, de gamle med deres
rekorder), og Vand eller heptan viser navnefeltet og top 10. Test aldrig med POST.

## Udrullet (22. dec. 2026)

Niels: "du må også gerne gøre klar til at opdate highscore scriptet". Skrevet ind i `highscore.gs`: `faeldning-ol` (Kemi-OL) og de 20 lister,
som gen 3-udkastene bruger (navnene står i udkastenes egne filer), så han kun skal udrulle én gang. Kemihammerens 16 fagordslister
`spil10-c1` til `-b8` er taget ud (ikke i brug siden 11. dec.); fanebladene i regnearket bliver. I alt 54 lister. `OPDATERING.html` er bygget
og afprøvet med et falsk regneark. Niels udrullede samme aften; alle 54 svarer med GET, og de gamle resultater er bevaret. Første forsøg blev en ny implementering (ny adresse) og virkede derfor ikke: Den gamle, `AKfycbz7CVe8...`, skal opdateres med Ny version. Test aldrig med POST.

Næste gang: Skriv linjerne i `highscore.gs`, og byg siden med `python3 byg_opdatering.py navn1 navn2 ...` (de nye lister får fed skrift).

## Venter

`faeldning-ol-uden` (Kemi-OL uden flammeprøve, 23. dec. 2026) er skrevet ind i `highscore.gs`, og `OPDATERING.html` er bygget (55 lister).
Udrullet af Niels 23. dec. 2026; alle 55 svarer med GET, og de gamle resultater er bevaret. Intet andet venter.

Nye gen 3-udkast med en highscore efter 22. dec. (fra `aminosyrer`) skal stå her.
