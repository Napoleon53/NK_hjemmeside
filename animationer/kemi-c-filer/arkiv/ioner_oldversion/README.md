# Ioner (ny 5. dec. 2026, tredje generation)

**Arkiveret 5. dec. 2026.** Samme dag samlet med sin søster til `superanimationer/ioner` (Niels: "Saml animationer til en animation"). Kom aldrig i menuen. Stierne til `../faelles/` virker ikke i arkivet.

Superanimation til Kemibogen C 2.1 "Ioner" og starten af 2.2 ("Grundstof eller ion?"). Åbn `index.html`. Ingen `fetch` og ingen moduler. Bygget direkte efter `../REGELSAET.md` (generation 3-opskriften) på `../faelles/opgavemotor.js`, uden panel og uden Kemichael.

**Ikke i menuen endnu.** Den ligger kun i sin egen mappe, til Niels siger til. Så får den en linje i `../../panel/menu.js` (kapitel C2, foran `sc2.1_salt_i_vand`) og linjen til `til_panelet.js` med `data-emne="ioner"`.

## Bestillingen

Niels 5. dec. 2026: "Jeg synes der mangler en ny 2.1 animation. Jeg synes der skal være en animation, der både træner eksistensen af ioner ... jeg savner altså en animation, der svarer til kemibogens kapitel 2.1 og 2.2."

1. **Pointen.** Et atom bliver til en ion ved at afgive eller optage elektroner, til yderste skal har 8. Ladningen er protoner minus elektroner og kan forudsiges ud fra hovedgruppen, og ionen er ikke det samme som grundstoffet.
2. **Hvad den afløser.** Intet. `atombygger` (C1) har elementer med ioner, men ingen animation svarede til C 2.1.
3. **Naboerne.** `atombygger` ejer atomets opbygning. `ioners_navne` ejer ionernes navne og de sammensatte ioner. `sc2.2_saltbygger` ejer ionforbindelser og formler. De røres ikke.
4. **Loftet.** Tre faner, højst fem opgaver pr. fane, grundstof 1-36.
5. **Layoutet.** Scenen er stjernen. Kortet står øverst i midten.

| # | Fane | Slags | Opgaver | Bogens figur |
|---|------|-------|---------|--------------|
| 1 | Fra atom til ion | forsøg og begreb, fuldt stilladseret (R12) | Natrium, Chlor, Magnesium, Oxygen | natriumion, chloridion, ladningsregnskab |
| 2 | Hovedgruppen | begreb, stilladset aftager | Kalium, Svovl, Fire grundstoffer, Carbon og neon, Jern | ioner-hovedgrupper (tabellen fyldes ud) |
| 3 | Grundstof eller ion? | hverdag og udfordring (R29) | Cornflakes, Mælk og bananer, Tandpasta, Ionens størrelse, Udfordring | tabellen i 2.2, ion-stoerrelse |

**Fane 1:** atommodellen med skaller til venstre og ladningsregnskabet til højre (én rød kugle pr. proton, én blå pr. elektron). Eleven klikker elektronerne væk eller ind og svarer på antal, ladning og formel. Oxygens orange elektroner er skjult, til eleven har svaret, at oxygen optager to.

**Fane 2:** det periodiske system foroven og bogens tabel forneden. Søjlerne fra de tidligere opgaver står fremme. Carbon deler elektroner, neon danner ingen ion, jern danner Fe²⁺ og Fe³⁺.

**Fane 3:** natriummetal i et pulverglas ved siden af cornflakespakken ("Indeholder natrium"), mælk og bananer, tandpasta, Na og Cl som atom og ion i rigtig størrelse. Udfordringen: en ukendt ion med 12 protoner og 10 elektroner.

## Afvigelser fra bogen

* Ionen af oxygen hedder oxidion i animationen, som chloridion. Bogen siger oxid (ordet ion behøver ikke at komme med).
* Grundstofferne går til 36. Bogens tabel har kun hovedgrupperne.

## Figurer

ChatGPT-figurer via Codex (R27) i `bil/`: cornflakes, mælk, tandpasta, bananer og natriummetal i pulverglas. Prompts, originaler og værktøj i `~/NK_Undervisning/animationsforslag/ioner-figurer/`. Målene står i `H.MAAL` og etiketternes pladser i `H.ETIKET` (`js/hj.js`).

## Filer

```
index.html            rammen: tre faner, teorien og rundvisningen
css/stil.css, js/kerne.js   som sc2.2
js/hj.js              grundstofferne 1-36, kugler, skilte, papir, figurerne
js/data.js            alle opgaver og tekster
js/sim_atom.js, sim_gruppe.js, sim_hverdag.js   de tre scener (1200 x 400)
js/rundvisning.js, app.js   rundvisningen, faneskift, genveje, tegneløkke
_selvtest.html        udviklerværktøj (87 påstande, ALT OK 5. dec. 2026), også i fire skærmstørrelser
```

Gemte fremskridt: `nk-ioner-atom1`, `nk-ioner-gruppe1`, `nk-ioner-hverdag1`.
