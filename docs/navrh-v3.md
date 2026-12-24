# MicroWins v3: profesionální vzhled

Stav k 21. 12. 2026: **naprogramováno** na větvi `design-v3` (odbočuje z `design-v2`). Je to návrh k vyzkoušení: do `main` se neslučuje a OTA se neposílá, dokud to vlastník appky neřekne. Obrázky níž jsou snímky běžící appky s testovacími daty (`/?seed`), ne maketa.

![Dnes, Projekty a detail úkolu](navrh-v3/1-dnes-projekty-ukol.png)

## Proč druhá verze návrhu

První návrh v3 stavěl celou appku na zdi z cihel: padající cihla, jantarová obrazovka po výhře, obří úzké titulky. Vlastník ho odmítl, protože působil dětsky. Chce profesionální appku. Z výzkumu platí dál pravidla z videí i ze snímků oceněných appek. Mění se jen to, odkud appka bere výraz: **z čísel a pořádku, ne z ozdob**.

## Směr v jedné větě

**Přístroj, ne hračka.** MicroWins je osobní deník výkonu: na každé obrazovce vede jedno číslo, barva vždycky něco znamená a nic nehraje divadlo.

## Pět pravidel

1. **Číslo vede.** Na obrazovce je jedno hlavní číslo (microwiny dnes, procenta projektu, procenta úkolu) v polotučném řezu s pevnou šířkou číslic. Kontext je jedna věta pod ním. Pryč je široký tučný řez „výsledkové tabule“ z v2.
2. **Jedna navigace.** Spodní lišta s pěti popsanými místy a nahoře název místa. Pryč jsou horní záložky i logo v hlavičce.
3. **Barva = význam.** Jantar je jen microwin a rekord. Postup má barvu postupu (volí se v Nastavení), po termínu je červená. Všechno ostatní je neutrální.
4. **Klid a přesnost.** Karty mají 12 px, tlačítka a štítky 6 až 10 px. Údaje stojí v jedné ploše dělené vlasovými čarami, ne v řadě stejných dlaždic. Pod ikonou projektu ani úkolu už není dlaždice.
5. **Pohyb jen jako odpověď.** Animuje se jen to, co udělal člověk. Trvá to 150 až 300 ms s plynulým doběhem (ease-out), bez pružného přehoupnutí. Stisk tlačítka ho zmenší na 0,97. Ohňostroj teček po odškrtnutí, lesk přes pruh a padající cihla zmizely. Nastavení „omezit pohyb“ v systému se respektuje.

## Navigace

| Místo | Co v něm je | Odkud se to vzalo |
|---|---|---|
| **Dnes** | přehled (zvolená podoba z Nastavení) a ToDo | záložky Přehled a ToDo |
| **Projekty** | seznam projektů; přepínač Seznam / Atomy | záložky Projekty a Atomy |
| **Time box** | list dne | záložka Time box |
| **Strom** | dnešní microwiny, strom, milníky | beze změny |
| **Analýza** | microwiny a projekty | beze změny, bez vlastního nadpisu |

Zůstala tato dřívější rozhodnutí:

- **Pořadí jde přeskládat.** Podržením místa ve spodní liště a tažením. Ukládá se do stejného `prefs.tabOrder` jako dřív, takže staré nastavení platí.
- **Appka se otevírá na prvním místě zleva.**
- **Addony se dál vypínají.** Vypnutý Time box zmizí z lišty. V Dnes se schová vypnutý Přehled nebo ToDo a s oběma vypnutými zmizí celé místo. Atomy zmizí z přepínače v Projektech. Odkaz na vypnutou záložku otevře první zapnutou záložku téhož místa, a když žádná není, první místo.
- **Přejetí prstem** vede mezi všemi pěti místy, v detailu projektu ani úkolu neplatí.

Logika míst je v `src/lib/nav.ts` a má test (`nav.test.ts`).

## Obrazovky

![Time box, Strom a Analýza](navrh-v3/2-timebox-strom-analyza.png)

- **Dnes.** Číslo dnešních microwinů a týden v tenkých sloupcích nahradil sedmisloupcovou zeď cihel. Nad sloupcem je počet, jantar svítí jen u dnů s microwinem. Pod tím „Dnes se pohnulo“ a ToDo.
- **Dnes** má pod názvem místa dnešní datum („středa 23. prosince“).
- **Projekty.** Ikona bez dlaždice, název, tenký pruh postupu, skluz slovem a procenta vpravo.
- **Detail projektu.** V liště jsou jen Statistiky, Upravit a „⋯“. Milníky, archiv a mazání jsou v nabídce (`ActionSheet`), aby koš nestál vedle tužky. Zbývá, Tempo a Uplynulo stojí vedle sebe v `Figures` (tři sloupce, prošvih červeně přes `tone: "late"`), ne jako seznam „popisek: hodnota“.
- **Úkol bez ikony** má po dokončení fajfku uprostřed svého místa, ne v rohu prázdného čtverce.
- **Detail úkolu.** Velké procento v běžné šířce, pod ním pruh postupu a kolečko s ryskami (`ui/ruler.tsx`). Kolečkem se točí tahem do strany, každý krok cvakne. Jedna ryska je krok úkolu, u velkého cíle hezké větší číslo (`niceStep`), aby se celý rozsah dal protočit. Šipky na klávesnici jedou po jedné rysce.
- **Analýza.** Šest stejných dlaždic je teď jedna plocha s údaji (`Figures`). Aktuální série je jantarová, jen když je dnešek zapsaný. Dny v pásu měsíce jsou neutrální a den s microwinem má jantarové číslo a linku.
- **Strom** má nahoře jen dnešní microwiny. Týden ve sloupcích je jen v Dnes, ať se graf neopakuje.
- **Time box, Nastavení a mapa atomů** mají nové základní prvky a stejné zaoblení. Rozvržení se neměnilo. Zaškrtávátko bloku v time boxu je dál 14 px, ale zásah má asi 24 × 26 px: doleva a dolů, doprava jen 4 px, aby ťuknutí na začátek textu dál otevíralo zápis.
- **Plovoucí tlačítko** nezakrývá konec stránky: stránka s ním má na telefonu dole 9,5 rem (`body:has(.mw-fab-in)` v `globals.css`).

![Světlý režim](navrh-v3/3-svetly-rezim.png)

## Přesné hodnoty

- **Barvy** zůstaly z v2 (`src/app/globals.css`): inkoustová modř, jantar `--win`, postup `--progress`. Mění se, kde se smí použít, ne odstíny.
- **Písmo** je jen Archivo. Hlavní čísla mají třídu `.mw-score`: tloušťka 620, běžná šířka, `letter-spacing: -0.035em`, číslice pevné šířky. Název místa v hlavičce má 24 px a polotučný řez, text aspoň 14 až 16 px.
- **Tvary.** Karta a skupina přepínačů 12 px (`rounded-lg`), tlačítko 10 px, štítek 6 px, segmenty 10 px, plovoucí tlačítko 16 px, dialog a spodní panel 20 px (Material 3). Ikona projektu a úkolu nemá dlaždici nikde, ani v hlavičce.
- **Pohyb.** Tlačítka 150 ms, pruhy 300 ms, indikátor záložky 200 ms, vše ease-out. Animace `mw-brick`, `mw-burst` a `mw-shine` jsou smazané, `mw-pop` nadskočí jen o 4 %.

## Co z v2 zmizelo a proč

| Pryč | Proč |
|---|---|
| Cihly (`WinWall`) a jejich dopad | působily jako hra; nahradil je týdenní graf `WeekWins` |
| Tečky rozletující se po odškrtnutí (`Burst`) | ozdoba u častého úkonu (video DgQVS1SR235: časté věci neanimovat) |
| Lesk přes pruh postupu, pružné přehoupnutí | ozdoba; profesionální appky pruh jen dotáhnou |
| Široký tučný řez čísel | „výsledková tabule“ působila sportovně až dětsky |
| Dlaždice pod emoji projektu a úkolu | dlaždice v každém řádku je znak generovaného vzhledu |
| Horní záložky, logo v hlavičce, nadpis „Analýza“ | tři vrstvy navigace a dvojí nadpis |

## Odkud brát podklady

Tahle sekce je pro toho, kdo bude v3 dodělávat nebo dělat v4.

### Videa o designu appek
- **Kde jsou:** ve složce `instagram-liked-downloader`, která leží v `REPOS` vedle tohoto repa. Videa nejsou v tomto repu a nesmí do něj, protože je veřejné a jde o cizí obsah. Totéž platí pro snímky z videí a screenshoty cizích appek.
- **Seznam:** soubor `metadata/index.json`, klíčem je kód videa (např. `DfPruJSxggG`). Videa o designu mají v `labels` štítek `design-aplikací` (242 videí). `transcript` je přepis řeči z Whisperu (má ho 222 videí), `file_path` vede na mp4 ve `downloads/` a `uploader` je autor. Odkaz na originál je `https://www.instagram.com/reel/<kód>/`.
- **Procházení:** `Spustit-Web-Galerii.bat` na ploše otevře galerii s filtrem podle štítku a hledáním v přepisech.
- **Dívej se na obraz, ne jen do přepisu.** Polovina obsahu je jen na obrazovce: autor řekne „this“ a ukáže efekt. Snímky z videa vytáhne funkce `extract_frames` z `ai_notes.py` (1 snímek za sekundu, bez skoro stejných, nejvýš 40). Spouští se z té složky:
  ```powershell
  .\venv\Scripts\python.exe -c "from pathlib import Path; from ai_notes import extract_frames; from scraper_downloader import load_index; d=Path(r'C:\temp\snimky'); d.mkdir(parents=True, exist_ok=True); print(extract_frames(load_index()['DfPruJSxggG']['file_path'], d))"
  ```
- **Co je k ničemu:** zhruba polovina videí jsou mluvící hlavy, duplicity nebo efekty jen pro web (kurzor, parallax). Tahle videa nesou pravidla, ze kterých v3 stojí:

| Kód | Co ukazuje | Kde je to ve v3 |
|---|---|---|
| Dgxyr17OA55 | 10 lišt: popisky, místa na dosah palce, velký nadpis nahoře | jedna spodní lišta s popisky, název místa v hlavičce |
| Dg-zoSQPEqY | 18 pravidel: tři velikosti písma, jedno hlavní tlačítko, text 16 px, největší je nejdůležitější číslo | „číslo vede“ |
| DhFhyPdJP4n | barvy: pozadí místo rámečků, sytost jako rozpočet, stejný význam = stejná barva | jantar jen pro výhru, plochy bez rámečků |
| DgF9OjDxYKD, DhJQ9RtoqhE | znaky generovaného vzhledu: všechno v kartě, tečky mezi slovy, řady stejných dlaždic | `Figures`, žádné dlaždice pod ikonami |
| DgQVS1SR235, DfXKRDQRBS_ | časování: stisk 0,97, 150 až 250 ms, časté věci neanimovat | pravidlo 5 |
| DgsEoveSQFd, Dgz3A-WSu2P | mikrointerakce: stisk, posun indikátoru záložky, dopočítání čísla | indikátor v liště, `AnimatedPercent` |
| Dg5UGwhymZ4 | ve tmě je blíž to, co je světlejší | karty a panely o stupeň světlejší |
| Dg8Knx5yqZP | prázdný stav má rovnou nabídnout akci | „Zatím žádný projekt“ s tlačítkem |
| DfPruJSxggG | výběr hodnoty kolečkem s ryskami a cvaknutím | kolečko v detailu úkolu |
| DdcCLyhsbZH | „bezpečný design neselže, ale nevynikne“ | výraz nese práce s čísly a daty, ne ozdoby |

- **Pozor na `ai_notes.py`.** Posílá každé video Claudovi a čerpá tím předplatné vlastníka. Bez jeho svolení ho nespouštěj.

### Oceněné appky
Prošly se snímky z Google Play a texty porot. Za vzor byly vybrány appky, které působí profesionálně:

| Appka | Ocenění | Co z ní |
|---|---|---|
| [Strava](https://play.google.com/store/apps/details?id=com.strava) | Google Play 2026, nejlepší na víc zařízeních | jedna signální barva na tmavém podkladu, data jako hlavní obsah |
| [Sofascore](https://play.google.com/store/apps/details?id=com.sofascore.results) | Google Play 2026, Best for Sports Fans | hustá data, čísla v barevných štítcích, tabulky bez ozdob |
| [Pocket Casts](https://play.google.com/store/apps/details?id=au.com.shiftyjelly.pocketcasts) | Google Play 2026, Best for Watches | čisté seznamy s vlasovými čarami, segmentový přepínač, jedna barva |
| [Qobuz](https://play.google.com/store/apps/details?id=com.qobuz.music) | Google Play 2026, Best for Entertainment | velký nadpis místa, sekce s nadpisem, tmavá a klidná |
| [Notability](https://play.google.com/store/apps/details?id=com.gingerlabs.notability) | Google Play 2026, nejlepší appka | výsledek jako jedno velké číslo a krátká věta |
| [Luminar](https://play.google.com/store/apps/details?id=com.skylum.luminar) | Google Play 2025, nejlepší na víc zařízeních | hodnoty se ladí kolečkem s ryskami, přístrojový dojem |
| [Structured](https://play.google.com/store/apps/details?id=io.unorderly.structured) | bez ocenění na Google Play | vzor pro time box: výška bloku = délka |

Vědomě se **nepřebíralo**: maskoti a hravé světy (Focus Friend, Riley, Duolingo, Finch). Ceny dostaly právem, ale vlastník chce opak.

Výzkum Googlu k [Material 3 Expressive](https://design.google/library/expressive-material-design-google-research) (46 studií, přes 18 000 lidí) platí dál. Výrazné prvky lidé najdou rychleji. Lišta bez popisků a rozházené seznamy ale použitelnost zhoršily. Proto má lišta slova a seznamy jsou obyčejné.

### V tomto repu
- `NOTES.md`: rozhodnutí, která platí (proč je co jak). Před změnou chování si přečti tabulku v kapitole 3.
- `src/app/globals.css`: barvy, `.mw-score`, animace.
- `src/components/ui/`: základní prvky (`Card`, `Button`, `Badge`, `TabPills`, `Fab`, `Figures`). Vzhled se mění tady, ne v obrazovkách.
- `src/lib/nav.ts`: místa ve spodní liště.

### Jak to zkontrolovat
- `npm run dev` a adresa `/?seed` nahraje testovací data (jen při vývoji, `lib/dev-seed.ts`).
- Fotit se má na 390 × 844 v tmavém i světlém režimu a na 1280 px. Hlídej, aby stránka nepřetekla do strany.
- Gesta zkoušej skutečným dotykem (CDP `Input.dispatchTouchEvent`). Syntetické PointerEventy přejetí neukážou.
- `npx tsc --noEmit`, `npm test`, `npx next build`. Build ne, dokud ve stejné složce běží dev server.

## Rozhodnutí z prvního návrhu

1. **Jedna navigace:** ano. Přeskládání zůstalo, jen se dělá v liště.
2. **Podržení u microwinu:** ne. Patřilo k obřadu s cihlou a do profesionálního směru nesedí. Microwin se dál zapisuje jedním ťuknutím.
3. **Zvuk:** ne.

## Co dál (nedodělané)

Hotové z prvního seznamu: kolečko s ryskami, ikony bez dlaždic v hlavičkách, jeden týdenní graf (jen v Dnes), jednotné zaoblení v Nastavení, atomech a time boxu.

- **Nic se nezkoušelo na skutečném telefonu** (ani druhé kolo z 24. 12.: datum v Dnes, „⋯“ v projektu, zásah zaškrtávátka, `:has()` ve WebView). Podržení položky ve spodní liště i tah kolečkem jsou ověřené jen emulovaným dotykem. Cvaknutí (`Haptics.selectionChanged`) je potřeba ohmatat na zařízení.

## Zdroje

- [Google Play Best of 2026](https://blog.google/products-and-platforms/platforms/google-play/best-of-play-awards-2026/)
- [Google Play Best of 2025](https://blog.google/products/google-play/best-apps-games-2025/)
- [Výzkum Material 3 Expressive](https://design.google/library/expressive-material-design-google-research)
- [Apple Design Awards 2023](https://developer.apple.com/design/awards/2023/)
- Videa: `https://www.instagram.com/reel/<kód>/` podle tabulky výše
