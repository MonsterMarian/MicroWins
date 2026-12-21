# MicroWins v3: návrh vzhledu

Stav: návrh k rozhodnutí, 21. 12. 2026. V kódu zatím není nic. Obrázky jsou maketa s vymyšlenými daty, ne snímky z appky.

## V jedné větě

**Appka je zeď, kterou stavíš.** Každý microwin je cihla, a když ji dnes položíš, celá obrazovka zjantaroví a zůstane tak do půlnoci.

V2 je uklizená, ale opatrná: tmavé karty, tenké pruhy, malá čísla. Cihly v ní jsou proužek v jedné kartě. V3 z nich dělá celou appku a všechno ostatní ztiší.

![Dnes před výhrou, Dnes po výhře, Projekty](navrh-v3/1-dnes-a-projekty.png)

## Čtyři odvážná rozhodnutí

### 1. Obrazovka změní barvu, když vyhraješ
Do první výhry je horní část tmavě modrá a na zdi chybí čárkovaná cihla. Po výhře se barvy otočí: jantarová plocha, tmavé cihly, dnešní bílá. Stav dne poznáš z druhého konce místnosti a nemusíš nic číst.

Jantar proto nesmí být nikde jinde než u výhry. Kdyby svítil i na odznacích a ikonách, zaplavení by nic neznamenalo.

### 2. Tvar říká, jestli je hotovo
**Kulaté je otevřené, hranaté je položené.** Kroužek úkolu se po odškrtnutí změní na cihlu, zaoblený řádek projektu na stovce zhranatí, blok v time boxu taky. Jedno pravidlo v celé appce a funguje i pro toho, kdo nerozezná barvy.

### 3. Postup je plocha, ne proužek
Řádek projektu se sám plní zleva. Detail úkolu se plní odspodu jako nádrž a číslo přes hladinu mění barvu. Zmizí tenké pruhy i dvojí zobrazení téhož.

Číslo se navíc s postupem **rozšiřuje**: 37 % je úzké, 100 % široké. Archivo tu osu má a v appce už je.

### 4. Jedna navigace místo tří
V2 má na Time boxu tři vrstvy: horní záložky, vnitřní záložky a spodní lištu. V3 má jen spodní lištu u palce:

| Místo | Co v něm je | Odkud se to bere |
|---|---|---|
| **Dnes** | zeď, série, ToDo | Přehled a ToDo |
| **Projekty** | seznam, detail, úkoly | Projekty; Atomy se otevírají tlačítkem „Rozsekat“ v úkolu |
| **Time box** | den po hodinách, tři hlavní věci, brain dump | Time box |
| **Zeď** | všechny výhry, složky, statistiky | Strom a Analýza |
| **+** | na Dnes a Zdi zapíše win, v Projektech založí projekt | plovoucí tlačítka |

Funkce se jen přestěhují. Výjimka je přeskládávání záložek a vypnutí Přehledu, viz otázky na konci.

## Hlavní okamžik: položení cihly

![Čtyři kroky položení cihly](navrh-v3/4-polozeni-cihly.png)

Tohle je jediné místo, kde appka smí být hlasitá. Celé to trvá do vteřiny a dá se to přerušit.

Hlasitost má tři stupně, aby se z radosti nestalo zdržování:

| Co se stalo | Jak často | Odezva |
|---|---|---|
| Odškrtnuté ToDo, krok v úkolu | mnohokrát denně | 150 ms, lehké cvaknutí, kroužek se změní na cihlu |
| Hotový projekt nebo milník | občas | řádek zhranatí a přejede po něm mátová, středně silné ťuknutí |
| **Microwin** | nejvýš jednou na věc a den | podržení, pád, dopad, zaplavení |

## Obrazovky

![Detail úkolu, Time box, Zeď](navrh-v3/2-ukol-timebox-zed.png)

- **Dnes.** Nahoře série jako věta, ne číslo s popiskem. Pod ní zeď (na Dnes jen vrchních osm řad), dole ToDo bez karet.
- **Projekty.** Jeden řádek je jeden projekt. Skluz je slovem, po termínu červeně. Emoji projektu zůstane před názvem, jen bez dlaždice; v maketě chybí.
- **Detail úkolu.** Číslo přes celou šířku. Místo posuvníku kolečko s ryskami, každý krok cvakne pod prstem. Hlavní tlačítko je velké „+5 testů“, ne ikona plus. Popis, váha a termín jsou pod „Nastavení“.
- **Time box.** Výška bloku je jeho délka. Co běží, je bílé, co je hotové, je hranaté a mátové. Tři hlavní věci a brain dump jsou nad hodinami; v maketě nejsou vidět.
- **Zeď.** Na cihlách je napsané, za co jsou. Ťuknutí otevře detail a záznamy. Nahoře filtr podle složek a přepnutí na Statistiky. Příští milník je čárkovaná cihla s číslem.
- **Prázdné stavy.** Vždycky ukazují místo pro cihlu a rovnou nabízejí akci. Prázdné ToDo večer je dobrá zpráva: „Všechno hotové.“

![První den a světlý režim](navrh-v3/3-prvni-den-a-svetly.png)

Horní plocha na Dnes je ve světlém i tmavém režimu stejná. Jantar na světlém podkladu má kontrast jen 1,4 a zeď by se na slunci ztratila.

## Přesné hodnoty

### Barvy
| Název | Tmavý | Světlý | Kde |
|---|---|---|---|
| Pozadí | `#0A1424` | `#F1F5FA` | celá obrazovka |
| Plocha | `#14223A` | `#DCE5F0` | řádky, plocha na Dnes (ta je vždy tmavá) |
| Ovládání | `#22344F` | `#CBD7E5` | lišta, vedlejší tlačítka |
| Jantar | `#FFB22E` | stejný | **jen výhra** |
| Máta | `#4FE3B0` | stejná | hotovo, plnění v detailu |
| Máta v řádku | `#17624F` | `#9FE9CF` | plnění projektu pod textem |
| Po termínu | `#FFCACA` | `#A11826` | jen text |

Spočítaný kontrast: text na jantaru 10,2, text na mátě 11,4, text na výplni řádku 6,7 tmavý a 13,2 světlý, „po termínu“ na výplni 5,0 a 5,6. Nejtěsnější je popisek v liště ve světlém režimu, 4,5.

### Písmo
Jen Archivo, žádné nové. Tři velikosti na obrazovku, navíc 14 px v liště.

| Role | Velikost | Řez |
|---|---|---|
| Titulek | 92 px na Dnes a Zdi, 64 px jinde | 800, šířka 62 % |
| Číslo | 40 px v řádku, 178 px v detailu | 850 až 900, šířka 62 až 125 % podle postupu |
| Text | 18 až 20 px, vedlejší 16 px | 400 až 750 |

### Tvar a rozestupy
- Otevřené 26 px, hotové 4 px, lišta a tlačítka plně kulaté.
- Mezery jen 4, 8, 12, 20 a 32 px. Dotyková plocha aspoň 48 px, řádky 56 a 88 px.
- Karty končí. Sekce odděluje barva plochy a mezera, ne rámeček.

### Pohyb
- Stisk zmenší tlačítko na 0,97 za 100 ms. Příchod zpomaluje, 180 až 260 ms.
- Změna tvaru jde pružinou s malým přeběhem. Hodnoty se měří na telefonu, ne od stolu.
- Animuje se jen `transform`, `opacity` a `clip-path`. Šířka písma se mění až po puštění, jinak by se řádek přepočítával.
- Vypnuté animace v systému: barva se prolne, nic nepadá.

## Co ukazují videa v obraze

Z 242 videí jsem vytáhl snímky (4 z každého, z dvaceti nejužitečnějších 7 až 14) a porovnal je s přepisy. Velká část je mluvící hlava, ale tyhle ukazují víc, než říkají:

| Video | Co je vidět | Co si z toho v3 bere |
|---|---|---|
| [Osm lišt](https://www.instagram.com/reel/DgdP-S1uS3Y/) | Lišta ze světa appky: vláček jede po trati, žába skáče po leknínech | Celá appka stojí na jednom předmětu, na cihle |
| [Výběr věku](https://www.instagram.com/reel/DfPruJSxggG/) | Z fialového posuvníku je obří číslo nad ryskami, číslice se při pohybu rozmažou | Kolečko v detailu úkolu |
| [Jedenáct tlačítek](https://www.instagram.com/reel/Dgxyj1sOEZ2/) | Podržení se plní pod palcem, šedé tlačítko říká, co chybí | Položení cihly |
| [Srdíčko](https://www.instagram.com/reel/DfXUrcwhPq_/) | Barva jen v zapnutém stavu, číslo se přetočí, vyletí jiskry | Tři stupně odezvy |
| [Plakáty s akcentem](https://www.instagram.com/reel/DfsTwyAxO_N/) | Skoro celá plocha jedna barva, obří písmo, třetí barva na jediné věci | Dnes po výhře: jantar, tmavá, jedna bílá cihla |
| [Styly appek](https://www.instagram.com/reel/Dg-zXyqhKUN/) | Pohyblivé písmo: úzká tlustá slova přes celý displej | Titulky 92 px |
| [18 rad pro appku](https://www.instagram.com/reel/Dg-zoSQPEqY/) | Tatáž appka se čistí krok po kroku, nakonec zbude jedna plocha a jedno číslo | Pryč s kartami a odznaky |
| [Veverka](https://www.instagram.com/reel/DgbdGymIfzP/) | Místo grafů a karet jeden skutečný předmět přes celou plochu | Zeď místo dlaždic se statistikou |
| [Přihlášení jako okénko letadla](https://www.instagram.com/reel/DfcssAvBG7L/) | Formulář se po přihlášení změní v palubní lístek | Tlačítko se promění v cihlu |
| [Prázdné obrazovky](https://www.instagram.com/reel/Dg8Knx5yqZP/) | Tlačítko uvnitř prázdna, oslava nuly | Prázdné stavy |
| [Barevná pravidla](https://www.instagram.com/reel/DhFhyPdJP4n/) | Pozadí místo rámečků, sytost jako rozpočet | Rozpočet utratíme naráz, u výhry |

### Kde si videa odporují
- **Akcent jen do deseti procent, nebo celá plocha?** Obojí. Většinu času je jantar v malém, zaplaví to až výhra.
- **Víc animací, nebo míň?** Podle četnosti. Časté věci skoro bez animace, vzácná výhra naplno.
- **Efekty (tekuté sklo, prach, holografické karty)?** Ne. Předvádějí techniku a s cihlou nesouvisí.

### Co podle nich prozrazuje generovaný vzhled a v2 to ještě má
Všechno v kartách, tečky mezi údaji („6 bloků · 4 h 45 min“), malý popisek nad každou sekcí, stejné zaoblení všude a mřížka šesti stejných dlaždic v Analýze. V3 to všechno ruší.

## Co dělají oceněné appky

Prošel jsem jejich snímky na Google Play a texty porot.

| Appka | Ocenění | Co z ní |
|---|---|---|
| [Focus Friend](https://play.google.com/store/apps/details?id=com.underthing.focus.friend) | [Google Play, nejlepší appka 2025](https://blog.google/products/google-play/best-apps-games-2025/) | Jeden předmět přes celou obrazovku a pokoj, který se prací zaplňuje. Čas je jen řádek pod ním. |
| [Riley](https://play.google.com/store/apps/details?id=com.nusretuzman.riley) | [Google Play 2026, Best Under the Radar](https://blog.google/products-and-platforms/platforms/google-play/best-of-play-awards-2026/) | Každý den je koule a profil je jejich hromada. Nejbližší příbuzný naší zdi. |
| [Notability](https://play.google.com/store/apps/details?id=com.gingerlabs.notability) | Google Play, nejlepší appka 2026 | Výsledek kvízu: obří „90 %“, krátká věta a tři řádky. Žádná karta. |
| [Strava](https://play.google.com/store/apps/details?id=com.strava) | Google Play 2026, nejlepší na víc zařízeních | Tmavá appka, oranžová patří hlavně tvé trase a výkonu. |
| [Duolingo](https://play.google.com/store/apps/details?id=com.duolingo) | [Apple Design Award 2023](https://developer.apple.com/design/awards/2023/) | Série má vlastní obrazovku s obřím číslem. Dlaždice s hranou vypadají, že jdou zmáčknout. |
| [Headspace](https://play.google.com/store/apps/details?id=com.getsomeheadspace.android) | Apple Design Award 2023 | Plné plochy barvy a jednoduché tvary, poznáš ji bez loga. |
| [(Not Boring) Habits](https://developer.apple.com/news/?id=9ab1g4r3) | Apple Design Award 2022, jen iPhone | Odškrtnutí se musí podržet a odezva se vrství jako ve hře. Odtud je položení cihly. |

Structured a Finch jsem prošel taky. Ocenění jsem u nich nenašel, ale svislá osa se zaoblenými bloky ze Structured je dobrý vzor pro time box.

**Google k tomu má čísla.** [Výzkum k Material 3 Expressive](https://design.google/library/expressive-material-design-google-research) (46 studií, přes 18 000 lidí) zjistil, že ve výrazném designu lidé našli hlavní prvky až čtyřikrát rychleji. Zároveň varuje před třemi věcmi, které v3 dodržuje:
- bez popisků u ikon použitelnost klesla, proto má lišta slova;
- rozházený seznam vypadal moderně, ale hůř se používal, proto projekty zůstávají obyčejný svislý seznam;
- část lidí chce klid, proto je hlasitá jen výhra.

## Co se může pokazit

| Riziko | Řešení |
|---|---|
| Dlouhé názvy a čísla do 12 číslic v obřím písmu | Nad 4 znaky se číslo zúží, nad 6 se zkrátí („1,2 mil.“). Název má dva řádky. |
| Stovky cihel | Na Dnes jen horní řady, Zeď vykresluje jen viditelné |
| Zpětný zápis zruší dnešní výhru | Obrazovka se tiše vrátí do modré, bez animace a výčitek |
| Přerušená série | Zeď zůstává celá. Titulek přejde na počet cihel, ne na „0 dní“. |
| Slabší telefon | Zaplavení je jeden `clip-path`; když nestíhá, prolne se barva |
| Čtečka obrazovky | Zeď je jeden popisek („49 microwinů, dnes jeden“), na Zdi seznam |

## Postup

Každý krok jde vyzkoušet zvlášť. Data, `lib/` a synchronizace zůstávají, mění se jen vzhled a rozložení. Větev `design-v3` z `design-v2`, bez slučování do `main` a bez OTA.

1. **Dnes a položení cihly.** Nejdřív na telefonu. Když to nebude bavit, zbytek nemá cenu.
2. **Navigace.** Čtyři místa, zrušení horních záložek, přestěhování ToDo a Atomů.
3. **Projekty a detail úkolu.** Plnění, kolečko, široká čísla.
4. **Zeď.** Strom, Analýza a milníky na jednom místě.
5. **Time box, dialogy, nastavení, přihlášení.**

Hotovo je krok, který projde testy, 360 px, světlý režim, velké systémové písmo a vypnuté animace, a hlavně zkouškou v ruce.

## Rozhodni prosím

1. **Navigace.** Čtyři pevná místa znamenají konec přeskládávání záložek. Vypnout půjde dál Time box, Atomy i ToDo, ale ne Přehled, protože Dnes je domovská obrazovka. Doporučuji ano.
2. **Podržení u výhry.** Půl vteřiny navíc u každého microwinu. Doporučuji ano, ToDo zůstane na ťuknutí.
3. **Zvuk při dopadu.** Doporučuji zatím ne, jen vibrace. Zvuk se dá přidat, až bude sedět zbytek.
