# NOTES — kontext, rozhodnutí a co dál

Shrnutí vzniku aplikace a plán dalších kroků. Jeden soubor, ať se nemusí lovit v historii chatu.

---

## 1. Zadání

Aplikace **MicroWins** ve dvou částech:

**Část 1 — struktura.** Úspěchy ve stromu (`Business / cold calls / X za den` se záznamy `[2; 1.1.2026]`, `[4; 5.6.2026]`, vedle toho `Fitness`). Když byl rekord 2 cold calls za den a dám 4, je to PR. Nová kategorie + záznam k dnešku s hodnotou > 0 = microwin. Nula se neřeší, záporné číslo nejde. Záznam je vždy číslo, klidně desetinné (`2.5 H`). Výchozí datum je den zadání, ale jde zadat i starší — **zpětný zápis se k danému dni jako microwin nepočítá, microwin je vždy jen k dnešku**.

**Část 2 — statistiky.** Tabulka dní z microwinů: kolik jich je za daný den, u každého text metriky, kde je **X** nahrazeno hodnotou z toho dne. Plus streaky a podobné funkce.

**Doplněk během práce.** Převzít 100 % funkcí z referenční ToDo aplikace (screenshoty): projekty s procenty, deadliny, tempem, úkoly s cíli a podúkoly, prstence, graf vývoje, deník změn. Pořadí sekcí: **projekty → strom → analýza/winstreak**. Vizuál volný, komponenty z 21st.dev se doladí později, až bude po ruce harness.

---

## 2. Co vzniklo

| Sekce | Route | Obsah |
|---|---|---|
| Dnes, Projekty, Time box | `/?tab=` | tři místa spodní lišty nad jedním hubem: Dnes = přehled + ToDo, Projekty = seznam (filtry, řazení) + Atomy, Time box; pořadí míst jde přeskládat podržením v liště, mezi místy se dá přejet prstem |
| Time box | `/?tab=timebox` | list dne: tři odškrtávací priority, brain dump přes celou výšku, návrhy z AI, pás rozdělané práce a mřížka půlhodin (`:00` / `:30`) nad bloky plánu; tahem se věci posouvají mezi trojkou, mřížkou a košem, na telefonu se čas vybírá ze spodního panelu „Kdy?“ a blok má vlastní panel (čas, délka, na zítra, smazat) |
| Atomy | `/?tab=atoms` | posouvací lišta úkolů, mapa jednoho z nich rozsekaná až na atomy (kreslený strom, tahem se kusy převěšují) a zakládání úkolu i projektu rovnou tady |
| Detail projektu | `/projects/[id]` | %, delta dne, start–deadline, zbývá dní, tempo %/den, popis, úkoly, milníky, archiv |
| Statistiky projektu | `/projects/[id]/stats` | prstence (Postup / Dny / Hotové úkoly), plošný graf, deník změn |
| Detail úkolu | `/tasks/[id]` | %, `630 / 2 000`, posuvník, −/+ s krokem, nastavení, podúkoly (cíl 1 = jen zaškrtnout) |
| Statistiky úkolu | `/tasks/[id]/stats` | totéž co u projektu, jen z historie úkolu: prstence (Postup / Dny / Hotové podúkoly nebo hodnota), graf, deník změn |
| Strom | `/tree` | dnešek + procházení složek s winy a jejich záznamy |
| Analýza | `/stats` | série, pruh měsíce, kalendář roku, přehled winů, tempo projektů |

Stack: Next.js 15 (App Router, vše klientské) · React 19 · TypeScript strict · Tailwind 4 · Vitest · Capacitor. Data v účtu (Supabase), v zařízení je jejich kopie v `localStorage` pro práci bez signálu. Time box se dá propojit s Google Kalendářem přes systémový kalendář Androidu ([návod](docs/navod-synchronizace.md)). Grafy jsou vlastní SVG bez knihoven. 462 testů nad doménovou logikou.

---

## 3. Rozhodnutí a proč

Věci, které ze zadání jednoznačně nevyplývaly a musely se dořešit:

| Rozhodnutí | Proč |
|---|---|
| **Denní součet, ne jednotlivý zápis** | „X za jeden den" je denní veličina. Dva zápisy 2 + 3 v jednom dni dají 5. Metrika se dá přepnout na režim „nejlepší pokus" (max) pro věci typu maximální váha na benchi. |
| **Rekord = nejvyšší denní součet** | Konzistentní s předchozím bodem. Rekord je vlastnost dne, ne okamžiku zápisu. |
| **Max jeden microwin na metriku a den** | Jinak by tři zápisy nad rekordem daly tři microwiny a číslo „kolik jich mám dnes" by ztratilo význam. Při zlepšení se microwin aktualizuje. |
| **Zpětný zápis rekord posouvá** | Když jsem 1. 1. udělal 10 hovorů a zapíšu to až teď, rekord *byl* 10. Microwin za to ale nedostanu — ten je odměna za dnešek. |
| **Zpětný zápis může zrušit dnešní microwin** | Pokud dodatečně přiznaný starší den překoná dnešek, dnešek rekordem nebyl. Minulé microwiny se nikdy nepřepisují, jsou to získané fakty. |
| **Procenta se zaokrouhlují dolů** | 99,7 % ještě není hotovo. Sedí to i s referenční aplikací (630/2000 = 31 %, ne 32 %). |
| **Denní otisky postupu (`snapshots`)** | Úkoly znají jen aktuální hodnotu. Bez otisku by nešel nakreslit graf ani deník změn. Jeden otisk na projekt a den. |
| **Statistiky úkolu jdou z jeho vlastních otisků** | Graf v detailu úkolu dřív vedl na statistiky projektu, takže úkol ukazoval průměr všech úkolů v projektu. Řada úkolu začíná jeho prvním otiskem: starší úkoly historii z doby před otisky nemají a nula před ní by tvrdila, že v ten den narostl celý postup. Den založení se naopak počítá od nuly, stejně jako „+X % dnes" v detailu. |
| **Doménová logika je oddělená od úložiště** | Zadání bylo o pravidlech a UI, proto appka začínala nad `localStorage`. Díky oddělení šlo později přidat účet a databázi bez přepisování pravidel (viz 5.1). |
| **Dva akcenty místo jednoho** | Jantar = microwin/rekord, máta = postup projektu, obojí z loga. Sémanticky odlišné věci; plochy jsou v inkoustové modré. |
| **Čtyři vzhledy v jedné appce** | Nastavení → Vzhled → Verze vzhledu: Původní (v1, výchozí), v2, v3, v4. v4 „Volt“ jsou obrazovky v3 v odvážné kůži (`v4: v3` ve `VIEWS`, proměnné a pravidla `[data-design="v4"]` v `globals.css`, háčky `mw-hero`/`mw-pill`, `docs/navrh-v4.md`). `lib/design.ts` drží volbu jen v zařízení, `designs/design-root.tsx` vybírá obrazovky. `src/components` = v3 a společné věci, `src/designs/v1` a `v2` = jen soubory, které se liší. Importují se napevno, `import()` na telefonu tiše visí (viz `lib/live-update.ts`). Změna obrazovky se do vyřazení starších vzhledů musí udělat ve v1, v2 a v3 (v4 ji dostane s v3); logika v `lib/` a `store-provider` je společná. Vyřazení vzhledu = smazat jeho složku, řádek v `DESIGNS` a `VIEWS` a jeho část na konci `globals.css`. |
| **Týden ve sloupcích místo cihel (v3)** | Zeď z cihel (`WinWall`) působila jako hra a vlastník chce profesionální appku. `WeekWins` ukazuje číslo dnešních microwinů a sedm tenkých sloupců s počty; jantar jen u dnů s microwinem. Celý směr v3 popisuje [docs/navrh-v3.md](docs/navrh-v3.md). |
| **Jedna navigace (v3)** | Spodní lišta + horní záložky + vnitřní záložky byly tři vrstvy. Teď je jen spodní lišta: Dnes, Projekty, Time box (místa hubu, `lib/nav.ts`), Strom, Analýza. ToDo patří ke dnešku, Atomy jsou přepínač v Projektech. Pořadí se dál ukládá po záložkách v `prefs.tabOrder`, takže staré nastavení platí. |
| **Vzácné akce projektu v „⋯“ (v3)** | Pět ikon v liště detailu bylo hádankou a koš stál vedle tužky. V liště zůstaly Statistiky a Upravit, Milníky, archiv a mazání jsou v `ActionSheet`. Mazání dál potvrzuje `HoldButton`. |
| **Žádné ozdobné animace (v3)** | Tečky po odškrtnutí, lesk přes pruh a pružné přehoupnutí padly. Animuje se jen odpověď na akci, 150-300 ms, ease-out (videa DgQVS1SR235, DfXKRDQRBS_). |
| **Mazání na podržení** | Nevratné mazání (projekt, úkol, atom, uzel stromu) potvrzuje `HoldButton`, ne ťuknutí. ToDo maže hned a nabízí Vrátit. |
| **Vybraná volba má obrys i fajfku** | Dlaždice (`Choice`) nesmí stát jen na odstínu, ten na slunci zanikne. Přepínač je vždy řádek `SwitchRow`, akce jedné položky vždy `ActionSheet` za „⋯“. |
| **Na obrazovce je jediné bílé tlačítko** | `--primary` patří hlavní akci. Vybraná záložka a pilulka „Teď“ mají `--segment`, dřív vypadaly stejně jako „Nový projekt“ a nebylo poznat, co je akce. |
| **Jantar je jen výhra** | Projekt ve skluzu má normální pruh a slovo „ve skluzu“, po termínu je červený. Jantarový skluz vypadal jako microwin. |
| **Mapa atomů se nezmenšuje pod 90 %** | Celý strom na šířku telefonu vyšel kolem 39 % a nešel přečíst. Celek ukáže tlačítko v liště mapy. |
| **Denní přičítání** | Úkol s číslem umí každý den v 0:01 sám přidat svůj krok (`autoIncreasedOn`, `applyAutoIncrease`). Nic neběží na pozadí: přičtení se dopočítá při otevření, i za zmeškané dny. Do synchronizace se neposílá, každé zařízení dojde ke stejnému číslu samo - odeslané by přepsalo novější ruční zápis odjinud. Cena: čerstvě přihlášené zařízení nemá v grafu denní otisky mezi ručními úpravami. |
| **Zelená na pět způsobů** | Vybrat odstín od stolu nešlo, tak jich je pět (Smaragd / Nefrit / Neon / Limetka / Šalvěj) a přepínají se v Nastavení. Sedí na `data-accent` na `<html>`, takže se to obejde bez přebarvování komponent. Jantar u microwinů se nemění. |
| **Cíl, hodnota a krok úkolu smí být desetinné, váha jen celá** | Uživatel chce přidávat po 0,5 (2026-12-10, dřív se vše zaokrouhlovalo na celá). Hodnoty se ukládají na 4 desetinná místa, ať sčítání kroků nevyrábí 0,30000000000000004. Posuvník jede po kroku, je-li menší než 1, jinak po celých. Cíl aspoň 1, krok větší než 0. |
| **Cíl 1 = zaškrtávátko** | Pruh a „1 / 1 · 100 %" u úkolu, který se dá jen odškrtnout, zabíraly řádek a nic neříkaly. Úkol s cílem 1 a bez podúkolů se proto kreslí jako checkbox — v seznamu i v detailu. |
| **Rozkliknutá záložka žije v adrese** | Návrat z detailu projektu končil vždycky na Přehledu, protože historie o záložce nic nevěděla. Teď je v `?tab=` a `router.back()` ji vrátí. |
| **Vlastní SVG grafy** | Žádná závislost navíc, plná kontrola nad světlým i tmavým režimem. |
| **Archiv místo mazání** | Odloženou složku nebo win je potřeba dostat ze stromu, ale ne z historie: statistiky, série a rekordy počítají dál se vším, co se kdy stalo. Razítko `archivedAt` dostane jen ten uzel, na kterém akce padla - podstrom se schová sám tím, že se do archivované složky nedá vejít, a po vrácení složky zůstane archivované to, co v ní bylo odložené zvlášť. Archiv se otevírá pod obsahem složky a jen tam, kde v něm něco je. |
| **Do složek se vchází, nerozbalují se** | Rozbalený strom byl s pár desítkami winů nečitelný. Vidět je vždy obsah jedné složky, cesta ven je v liště nad ní. Rozbalují se jen samotné winy - ty už další úroveň nemají. |
| **Několik pohledů na winy místo jedné tabulky** | Pětisloupcová tabulka odpovídala na všechny otázky naráz a na žádnou pořádně. Pohledy (Stručně / Postup / Dnešek / Žebříček / Úplná tabulka) se přepínají v Nastavení, výchozí je nejstručnější. |
| **Kalendář po celých rocích** | "Posledních 53 týdnů" začínalo uprostřed loňska a nešlo se podle toho zorientovat. Rok je pevná jednotka, mřížka se sama posune na dnešek. |
| **Lokální zálohy padly (14. 10. 2026)** | Data žijí v databázi účtu a přihlášení je povinné, takže export, import, ukládání po částech i ukládání map atomů do souboru zmizelo i s kódem (`backup.ts`, `import.ts`, `parts.ts`, `map-transfer.tsx`, `backup-dialogs.tsx`). Kopie dat v telefonu zůstává - slouží pro chvíle bez signálu, ne jako záloha. |
| **Úkol s podúkoly: čísla, podúkoly, nebo obojí** | Úkol s podúkoly se dřív počítal jen z nich, takže první podúkol pod rozdělanými 50 / 250 shodil úkol na 0 % a čísla zmizela z obrazovky. Teď má úkol volbu `progressFrom` (Nastavení úkolu → Postup z): **Čísla** (podúkoly se nepočítají), **Podúkoly** (výchozí, jako dřív), **Obojí** - dva pruhy pod sebou a procenta úkolu jsou jejich průměr, ať jde z obrazovky vyčíst proč. Při prvním podúkolu pod úkolem s rozdělanými čísly se nabídne rovnou Obojí. Atomizér při rozsekání rozdělanou práci přesune do prvního dílu (`carryProgressToSubtask`) - tam je kus buď rozsekaný, nebo ne. |
| **Ikona jako string s předponou** | Emoji se ukládá rovnou, kreslená ikona jako `lucide:Dumbbell`. Stará data zůstala platná a nic se nemigrovalo. Komponenty se importují jmenovitě, aby v balíku neskončilo všech 1500 ikon knihovny. |
| **Ikonu má jen složka, ne win** | Winy poznává oko podle druhu (měrák / fajfka / hvězda) a vlastní ikona by ten rozdíl zakryla. Složka bez vybrané ikony zůstává kresleným `Folder`, takže strom bez jediné ikony vypadá jako dřív a nic se nemigrovalo. |
| **ToDo je samostatný seznam, ne třetí pohled na projekty** | Kdo si chce odškrtnout, co má koupit, nemá kvůli tomu zakládat projekt s procenty a deadlinem. Položka umí napsat, odškrtnout, přepsat a smazat; jediné nepovinné navíc je termín, a i ten se přidává až dodatečně. Žádná procenta, cíle ani jednotky - to už je úkol a ten v appce je. |
| **Odškrtnutá položka se maže sama, výchozí je 6 h** | Hned by nešla vrátit omylem odškrtnutá věc a odpoledne by nebylo vidět, co za den odpadlo. Později by z toho byl druhý archiv - na to jsou projekty. Do té doby leží pod otevřenými, nejnovější první, takže postupně klesá a zmizí odspodu. Doba se dá v Nastavení přehodit (15 min až den) nebo mizení úplně vypnout; napevno v kódu bylo šest hodin dřív a nešlo s tím nic dělat. |
| **Vypnuté mizení je nula, ne druhý přepínač** | Funkce v `todos.ts` berou dobu v milisekundách a `0` znamená „nemaže se". Kdyby se vedle doby tahal ještě `enabled`, musela by na něj myslet každá z nich zvlášť - a stačí, aby ho jedna přehlédla, a položka zmizí, i když mizet neměla. V nastavení jsou volby dvě (vypínač + doba), protože vypnutí si má pamatovat, co bylo nastavené. |
| **Indikátor času je vlasový pruh a jedna tichá věta** | Šedý pruh, 2 px, a vedle něj „zmizí za 5 h" - obojí se přepočítává po minutě. Hodiny se nedrobí na minuty schválně: u pěti hodin nikoho nezajímá, jestli je jich 5:12 nebo 5:47, a přesné číslo by z poznámky udělalo odpočet. |
| **Termín u ToDo je nepovinný a přidává se až potom** | Pole nahoře zůstalo jedno: seznam na dnešek se píše Enterem za Enterem a políčko s datem by ten rytmus rozbilo. Termín se navěsí ťuknutím na hodinky v řádku. Pořadím nehýbe (seznam si člověk skládá prstem), hlásí se barvou: propadlý červeně, do hodiny tmavě. |
| **V dialogu termínu je nahoře den, dole rychlá volba** | Kdo dialog otevře, ví, co chce nastavit - pole tedy patří nahoru a nabídky pod ně jako zkratka, ne jako první, přes co se musí přečíst. Na tlačítku je velké to, co se dá vyslovit („Zítra ráno"), a spočítaná hodina jen drobně pod tím: ta je důsledek volby, ne volba sama. |
| **Rychlé termíny jsou pravidla, ne texty** | „Zítra ráno" se musí dát přenastavit na šestou a musí jít přidat vlastní tlačítko, takže se nabídka neukládá jako hotový text, ale jako pravidlo, které se přepočítá až při otevření. Druhy jsou tři a pokrývají všechno: `offset` (za N minut), `day` (za N dní v HH:MM), `weekday` (nejbližší den v týdnu). Viz `lib/due-rules.ts`. |
| **„Nejbližší sobota" počítá i dnešek - do zadané hodiny** | V sobotu v sedm ráno je nejbližší sobota dnešek, v devět už sobota za týden. Kdyby se dnešek nepočítal nikdy, byla by nabídka k ničemu právě v den, kdy se hodí nejvíc; kdyby se počítal vždycky, vyrobila by termín v minulosti. Den bez hodiny platí celý den. |
| **Appka se otevírá na prvním místě zleva** | Dřív o tom rozhodoval obsah - něco k odškrtnutí = ToDo, jinak Přehled - jenže appka pak startovala pokaždé jinde a přeskládané pořadí nic neznamenalo. Teď platí jednoduché pravidlo: co si člověk ve spodní liště přetáhne doleva, to uvidí po spuštění. |
| **Termín v ToDo a blok v plánu jsou jedna věc ze dvou stran** | Položka s hodinou se v mřížce ukáže jako čárkovaná stopa a ťuknutím se z ní stane blok; posunutí bloku naopak přepíše termín položky. Dvě čísla, která si můžou odporovat, jsou horší než jedno: jinak by po přesunu bloku na odpoledne zůstal v ToDo svítit ranní termín a nikdo neví, čemu věřit. |
| **Stopa se na blok mění ťuknutím, ne sama** | Kdyby si termíny zakládaly bloky samy, plán by se zaplňoval bez zásahu a smazaný blok by se hned vrátil (termín ho vyrobí znovu). Čárkovaná stopa proto zůstane stopou, dokud na ni někdo neťukne. |
| **Plán dne je hloupý schválně** | Blok ví jen kdy začíná, jak dlouho trvá a co se v něm dělá. Žádná procenta ani cíle - ty už mají svoje místo v úkolech. Plán odpovídá na jinou otázku: *kdy* na to bude čas. Odškrtnutí bloku z položky ToDo odškrtne i tu položku (jedna věc ze dvou stran), úkolu projektu se ale nesahá - nastavit ho na sto procent za odsezenou hodinu by lhalo o postupu. |
| **Bloky se smějí překrývat** | Ubránit se překryvu by znamenalo bloky odstrkávat nebo puštění zakazovat. Dvě věci vedle sebe jsou lepší: je z nich na první pohled vidět, že si to člověk naplánoval přes sebe. Šířku počítá `layoutDay` ze sloupců celého shluku, aby na sebe sousední bloky navazovaly. |
| **Do plánu se hází z pásu na jedno ťuknutí** | Nahoře leží otevřené ToDo a nedokončené úkoly; ťuknutí posadí věc do nejbližšího volna a řekne hláškou kam. Kdyby se pás ptal na čas, přestala by to být cesta na jedno ťuknutí - a člověk by radši neplánoval nic. Přesný čas se doladí tahem, ťuknutím do mřížky nebo v editoru. |
| **Blok se zvedá až po podržení prstu** | Mřížka je plná bloků a stránka se musí dát pořád normálně scrollovat, takže okamžitý tah nejde. Stejné pravidlo (a stejných ~350 ms) jako u přetahování v seznamech. Za spodní hranu se blok chytá hned - úchyt je malý a na scrollování si ho nikdo neplete. |
| **Čas v plánu je minuta od půlnoci, ne `Date`** | Plán je vlastnost dne, ne okamžiku. S čísly se počítá bez pastí na letní čas a den se ukládá stejně jako všude jinde v appce - `YYYY-MM-DD` v lokálním čase. |
| **Přejetí prstem mezi místy** | Místa spodní lišty v jejím pořadí (výchozí Dnes - Projekty - Time box - Strom - Analýza), doleva dál, doprava zpět. Necyklí se: "swipe mě vrátil na začátek" je nepříjemné překvapení a člověk pak neví, kde v řadě stojí. V detailech neplatí - odvedlo by od rozdělané práce a v úkolu si vodorovný tah bere posuvník. |
| **Time box nemá vlastní data, jede na blocích plánu** | Papírový list dne a Plán dne mluví o tomtéž dni. Dva seznamy, které o sobě nevědí, jsou nejhorší, co plánovač může mít: v jednom je schůzka, ve druhém ne a nikdo neví, čemu věřit. Políčko mřížky je tedy obyčejný blok - co se napíše do time boxu, stojí i v plánu a odškrtává se jednou. Ke dni patří navíc jen tři priority a brain dump, na ty je `DaySheet`. |
| **Hodina na řádek, ne půlhodina** | Půlhodina na řádek by dala 38 řádků a na telefon by se vešla sotva půlka dne. Hodina se sloupci `:00` a `:30` jich má devatenáct a celý den se vejde na jednu obrazovku - o to na listu jde: vidět dnešek jedním pohledem. |
| **Rozsah mřížky je nastavitelný a smí přetéct přes půlnoc** | Výchozích 5-23 sedí na předlohu, ale budíček ani večerka nejsou pro každého stejné. Konec před začátkem (7-1) proto není chyba: hodiny po půlnoci se plánují na **další den**, protože blok se ukládá ke dni, ve kterém se odehrává. Každý řádek si tak nese svoje datum. |
| **Navázaný blok se v mřížce nepřepisuje** | Blok z ToDo, z úkolu nebo z hlavní věci dne ukazuje jméno toho, na co odkazuje, takže přepsat ho v políčku by vypadalo, že se nic nestalo: text by se uložil do bloku a na obrazovce by dál svítil původní. Ťuknutí na něj proto odškrtává, stejně jako zaškrtávátko vedle. Přejmenovat se dá tam, kde ta věc bydlí. |
| **Atom je podúkol, ne nová struktura** | Rozsekání úkolu se dá zapsat tím, co appka umí odjakživa - podúkolem. Díky tomu se atomy rovnou počítají do procent úkolu i projektu a hotový atom posouvá postup. Vlastní struktura by znamenala, že každý úkol žije dvakrát a čísla si odporují. Nový atom má cíl 1, takže je z něj zaškrtávátko: hotovo, nebo ne. |
| **Mapa atomů je graf na plátně** | Odsazený seznam držel stejnou informaci, ale rozsekaný úkol se čte jako strom - kdo dělí práci, kreslí větve, ne odrážky. Uzly jsou obyčejné HTML nad SVG s hranami (text se zalomí, tlačítka uvnitř fungují jako všude jinde) a rozmístění počítá čistá funkce po listech (`atom-tree.ts`): každý list dostane svůj sloupec, rodič se posadí doprostřed nad svoje děti, takže se hrany nekříží. Na telefon se strom po otevření sám napasuje na šířku a dál se dá přiblížit - 375 px na to nestačí, ale posouvat plátno jde. |
| **Dvě věci v jedné půlhodině stojí vedle sebe** | Pod sebou vypadaly jako seznam kroků za sebou, přitom se dějí naráz. Vedle sebe to čte stejně jako překryté bloky v Plánu - dva sloupce v jednom políčku. |
| **Políčko ani priorita text neusekává** | V mřížce není kam dlouhý zápis rozkliknout, takže by se ztratil. Pole proto rostou s textem (`AutoTextarea`) a řádek mřížky se roztáhne podle nejvyššího políčka. |
| **Číslo priority je zároveň zaškrtávátko** | Pořadí i odškrtnutí vedle sebe by na řádku sebraly místo textu, a ten je tu to hlavní. Vygumovaná priorita se odškrtnutí zbaví sama - na prázdném řádku nemá co dělat. |
| **Tažení hledá cíl pod prstem; myš táhne hned, prst po podržení** | Řádky mřížky mají po zalamování různou výšku a plátno atomů je navíc zvětšené, takže žádný pevný přepočet souřadnic by neseděl - cíl se bere z toho, nad čím prst visí (`elementFromPoint`). Prstem se stránka scrolluje tahem, proto se u dotyku čeká 420 ms jako u seznamů; myší se nescrolluje nic, tam by čekání znamenalo jen to, že „přetahování nefunguje". Obojí drží jeden `useHoldDrag` (`components/ui`), aby se to v každém addonu nechovalo jinak; cíl se přepisuje jen při skutečné změně, jinak by se mřížka překreslovala desetkrát za sekundu. |
| **Klíč k AI nebydlí v nastavení appky** | Klíč nesmí opustit zařízení. Leží proto ve vlastním klíči localStorage (u každého poskytovatele svůj), nesynchronizuje se a na obrazovku se nevypisuje zpátky - jde jen přepsat nebo smazat. Do kódu ani do commitu nesmí vůbec: repozitář je veřejný a z něj si telefon tahá balíky, takže by si klíč přečetl kdokoliv. Ven odchází jen text brain dumpu, a jen na stisk tlačítka: appka jinak nikam sama nevolá. |
| **Poskytovatelé AI jsou dva, výchozí je Claude s nejlevnějším modelem** | Gemini umí být přetížený a hlásit „high demand", takže návrhy nesmí stát na jednom poskytovateli. Claude jede přes oficiální SDK s nejlevnějším modelem (`claude-haiku-4-5`) - vytáhnout ze zápisků pár úkolů je malá práce a dražší model by ji neudělal lépe. Klíč i model si každý poskytovatel drží svůj, takže přepnutí tam a zpět nic nezahodí, a SDK se načítá až při prvním dotazu (`import()`), aby balík nezatěžovalo těm, kdo návrhy nepoužívají. Změna nastavení se ohlašuje událostí - klíč se zadává v dialogu nad otevřeným listem a tlačítko se má objevit hned, ne po restartu. |
| **Hlavní věc dne a blok jsou jedna věc ze dvou stran** | Trojka nahoře říká *co*, mřížka *kdy* - a je to tentýž úkol, takže odškrtnout se má jednou. Přetažení z trojky do mřížky proto blok **kopíruje i s odkazem** (`priorityId` ve tvaru `den#pořadí`): v trojce věc zůstává, v mřížce přibude čas. Odkaz nemá vlastní id, protože priorita ho nemá - drží ji den a pořadí. Z toho plyne, že **prohození dvou priorit musí přesunout i odkazy bloků**, jinak by blok po prohození ukazoval na cizí text a odškrtával něco jiného. Druhé puštění na totéž políčko nic nevyrobí - dva stejné zápisy přes sebe by se musely odškrtávat oba. |
| **Do time boxu se hází z pásu rozdělané práce, stejně jako do plánu** | Bez pásu se věc, která už leží v ToDo nebo v projektu, musela do listu přepsat rukou - a tím v appce žila dvakrát, s vlastním odškrtáváním a bez vazby na postup. Ťuknutí ji posadí do nejbližšího volna, tažením se pustí přesně do půlhodiny, kterou si člověk vybere; blok si v obou případech nese odkaz, takže hotovo platí na obou stranách. |
| **Koš se ukáže teprve při tažení** | Navázaný zápis se nedá smazat vygumováním textu (ten není jeho) a trvalá ikonka koše v každém políčku by sebrala místo, o které v mřížce jde nejvíc. Bublina v levém dolním rohu se proto objeví jen ve chvíli, kdy se něčím táhne, a smazané se nabídne zpátky hláškou - stejně jako jinde v appce. Dřív to byl pruh přes celou spodní hranu, jenže tam se při tahu roluje: kdo mířil dolů na pozdější hodinu, pustil věc do koše. Bublina sedí nad pásmem rolování. |
| **Kus mapy se převěšuje tahem** | Rozsekávání je hádání, takže první nástřel skoro nikdy nesedí a přerovnat mapu musí jít bez mazání a psaní znovu. Puštění na jiný uzel kus i s celým podstromem převěsí pod něj (`reparentTask`); podstrom se nikam nekopíruje, stačí přepsat rodiče. Odmítne to dvě věci: **sám do sebe nebo do svého potomka** (strom by se zacyklil a kus i s obsahem by zmizel z dosahu) a **do cizího projektu** (procenta i otisky se vedou po projektech). Kam pustit nejde, to se ani nerozsvítí. |
| **Sbalit mapu znamená první patro, ne úplně všechno** | Sbalený kořen by z celé mapy nechal jeden rámeček a to není přehled, to je prázdno. Tlačítko proto sbalí všechno pod kořenem a sbalený uzel řekne, kolik kusů schoval - jinak by vypadal jako atom. |
| **Schovaný projekt místo dalšího archivu** | Nápad, který se teprve krájí, nemá zabírat řádek mezi projekty s procenty a deadlinem. Archiv na to nesedí - ten znamená "hotovo, uklizeno" a má vlastní filtr, kde by se nový projekt tvářil divně. Schovaný projekt se nekreslí ani v Projektech, ani v přehledech; jeho úkoly ale žijí normálně a dají se naplánovat. Přepíná se okem nad mapou. |
| **Smazání úkolu bere celý podstrom** | Dřív mizely jen přímé podúkoly. Do dvou pater se to nepoznalo, ale atomizér rozsekává do hloubky a vnuk osiřelého rodiče by v datech zůstal navždy: ze seznamů by zmizel, do součtů by se počítal dál. |
| **Gesto se pozná až po puštění** | Přejetí musí vyhrát nad scrolováním a to se dá rozhodnout jedině z celého tvaru pohybu: 64 px do strany, nejmíň 1,6× víc než nahoru/dolů, do 700 ms. Uvnitř vodorovného scrolleru (kalendář roku, cesta ve stromu, široká tabulka) patří gesto jemu - ale jen dokud tam je kam posouvat, doscrollovaná tabulka prst nepotřebuje. Myš ne: tahem myši se vybírá text. |
| **Brain dump je seznam řádků, ne jedno pole** | Z dumpu se má dát táhnout do trojky i do mřížky - z jednoho textarea to nejde, protože v textovém poli patří tah výběru textu. Každý řádek má proto vlastní pole a úchyt; data zůstávají jeden text řádků spojených `\n`, takže se nic nemigruje a AI návrhy jedou dál. Řádek má stabilní id, aby při mazání a přeskakování neskákal fokus mezi řádky. Řádek tažením ven z dumpu zmizí (věc nesmí ležet dvakrát), na koš jde taky. |
| **Čas za dvojtečkou plánuje řádek dumpu sám** | „úkol1:14:30" je dohoda s appkou: napřed co, za dvojtečkou kdy - tak, jak věc člověka napadne (od 13. 10. 2026; dřív se čas psal dopředu, „14:30 běh", a to se čte dál, ať se nerozbijí staré řádky). Do mřížky jde jen text („úkol1"), řádek se odchodem z pole změní na blok a z dumpu vypadne. Text se bere co nejkratší, takže dvojtečka uvnitř textu („Poznámka: zavolat:14:30") nevadí. Nestane se to během psaní, ale až když se od řádku odejde - jinak by řádek mizel pod prstem. Nesmyslný čas (25:00) i samotný čas bez textu zůstávají obyčejným zápisem. |
| **Nestihl jsem: přenos, ne kopie** | Nedokončené hlavní věci z dřívějších dnů se samy nabízejí v sekci nad trojkou - bez ní by včerejší list přestal existovat v okamžiku, kdy se den otočil. Přenos (ťuknutím, tahem) věc na původním dni **nechá** (historie se nepřepisuje, jen se odškrtává), jen ji označí `carriedTo`, takže přestane obtěžovat. Vezmou se jen hlavní věci; zápisy v mřížce jsou historie dne, ne úkol, a propadlé položky ToDo se hlásí červeně v pásu samy. |
| **Propojení ToDo s time boxem jde vypnout** | Někdo chce list dne čistý - jen věci, které si nadiktoval sám nad dump. V Nastavení → Addony se proto pásmo nad listem vypíná (data se nemažou, jen se přestanou nabízet). Chybějící volba ze staršího nastavení znamená zapnuté, jinak by po aktualizaci položky z pásu zmizely. |
| **Pás ukazuje všechna otevřené ToDo, rozplánovaná ztlumená** | Dřív se ukazovalo jen to, co ještě dnes nemá blok - ale pak se položky dostaly do mřížky a pás ztichl úplně, což vypadalo jako rozbité propojení. Teď zůstává na očích všechno otevřené: co dnes stojí v mřížce, jen ztlumené a s fajfkou a časem („✓ 14:30"), a znovu se plánovat nedá - ťuknutí jen připomene, kde stojí. |
| **Plán dne padl, time box převzal mřížku** | Dva pohledy na ty samé bloky (Plán a Time box) si dělily práci, kterou dělá lépe jeden: time box má k blokům navíc trojku a brain dump, takže Plán neměl co říct, co by time box neřekl lépe. Addon, záložka, volby podoby i vlastní složka komponent zmizely; **časové bloky zůstávají** - mřížka time boxu z nich celá stojí. Uložené pořadí záložek a vypnuté addony se o zrušený Plán očistí samy při načtení. |
| **Pět sekcí listu dne je vždy všech pět** | Pás rozdělané práce, Nestihl jsem, trojka, mřížka a brain dump jsou list dne - kdo hledá věc, smí vědět, kde stojí, i když je prázdná. Sekce proto nesmí mizet podle toho, jak jsou zrovna prázdné (pás i Nestihl jsem vypíší vlídnou poznámku), a rozvržení „Záložky" padlo úplně: schovávalo brain dump na vlastní obrazovce, takže na té s dnem vždycky něco chybělo. Jediná výjimka je vědomá: s vypnutým propojením ToDo a prázdnými úkoly se pás schová, protože si to člověk explicitně přehl. |
| **Ťuknutí na úchyt plánuje, podržení vybírá čas, tah přesouvá** | Na telefonu je tažení přes půlku obrazovky nemotorné - proto má každý úchyt (priorita, řádek dumpu, věc z „Nestihl jsem", ToDo) i cestu na jedno ťuknutí: věc padne do nejbližšího volna, u dumpu s časem dopředu na svůj čas. Hláška pak nabídne **Změnit** a ta otevře spodní panel „Kdy?“: délka, nejbližší volno a všechny půlhodiny dne, ťuknutí na čas rovnou plánuje. Stejný panel otevře podržení úchytu, po kterém se prst nehne (zápis z mřížky otevře svůj panel bloku). Vzor je Structured: čas a délka se vybírají čipy, ne tahem. Už rozplánovaná priorita se ťuknutím nerozdvojuje. |
| **Duch tažení říká, kam věc padne** | Prst zakrývá přesně to políčko, na které míří, takže duch visí nad prstem a pod názvem píše cíl („→ 14:30", „→ 2. hlavní věc", „↔ prohodit s 3.", „→ pryč z listu"). Každý nový cíl jemně cvakne, takže se půlhodiny dají nahmatat. Nad vlastním řádkem duch nic nepíše - puštění tam tah jen zruší. |
| **Agenda se při tahu nerozbaluje celá** | Dřív se při začátku tahu rozbalilo všech 36 půlhodin naráz a obsah pod prstem uskočil o stovky pixelů, takže se netrefilo nic. Teď je řádek volna sám cílem: podržený prst ho po 450 ms rozbalí na půlhodiny (jen ten úsek, dolů od místa, kde prst visí, a cíl se pod stojícím prstem najde znovu) a puštění rovnou na něj otevře „Kdy?“ jen s tímhle úsekem. Úsek, který dnes už uplynul, nabídne celý den - do minulosti se neplánuje. |
| **Agenda je výchozí rozvržení** | Prázdná mřížka 5:00-23:30 má v seznamu přes 1 600 px a brain dump pod ní ležel o dvě obrazovky níž. Agenda se slitým volnem stránku na telefonu zkrátí zhruba na polovinu. Kdo si seznam vybral, tomu zůstane - mění se jen výchozí hodnota. |
| **Blok: panel místo křížku, délka tahem za pilulku** | Malý × (20 px, v papíru 14 px) se ťukal omylem a délka bloku se v time boxu měnit nedala vůbec. Ťuknutí na zápis teď otevře spodní panel: text (u navázaných jen odkud je), čas ±30 min, čipy délky, Hotovo, Na zítra, Smazat. V seznamu a agendě má zápis pilulku s délkou: tah za ni blok protáhne do půlhodiny, kde se prst pustí (táhne hned, bez podržení, takže má `touch-action: none`), ťuknutí na ni otevře panel. Úchyt bez podržení nikdy „nepustí" na místo, kde už je - jinak by obyčejné ťuknutí blok zkrátilo. |
| **Švihnutí po bloku: doprava hotovo, doleva na zítra** | Dvě nejčastější akce bez otevírání čehokoli, s Vrátit v hlášce. Švihnutí se s podržením pro tah dělí časem a směrem: prst, který se do 420 ms rozjede do strany o 12 px, švihá (tah se tím sám zruší); prst, který podrží, táhne. Řádek má `data-no-swipe`, aby švihnutí nepřeplo sekci appky, a `touch-action: pan-y`, aby svislý pohyb dál roloval. Jen dotyk, myší se nešvihá. |
| **Tah nepřepne sekci appky** | Rychlý tah do strany (podržení + mávnutí pod 700 ms) vypadal pro přejetí mezi sekcemi jako gesto a puštěná věc odjela i s obrazovkou. Běžící tah si proto značí `data-mw-drag` na `<html>` a přejetí se podle něj zdrží. Značka mizí až po doběhnutí puštění, protože oba posluchače visí na stejné události. |
| **Den se přepíná švihnutím v hlavičce** | Jen v hlavičce s datem: na zbytku listu patří vodorovné gesto sekcím appky a řádkům mřížky. Ťuknutí na datum otevře systémový výběr data. |
| **Pilulka „Teď“, ne automatické rolování** | Když je aktuální půlhodina mimo obrazovku, dole se ukáže „↓ Teď 9:20“. Sama se stránka neroluje - trojka nahoře má zůstat to první, co člověk po otevření vidí. Viditelnost se měří při rolování, ne přes IntersectionObserver: ten v okně, které zrovna nekreslí, nedá vědět vůbec. |
| **Zapsat do brain dumpu odkudkoli** | Plovoucí tlačítko otevře panel s jedním polem: Enter uloží řádek a pole zůstane připravené na další, čas dopředu („14:30 běh") ho posadí rovnou do mřížky. Brain dump je na telefonu pod mřížkou a „rychle si to zapsat" nesmí znamenat sjet o obrazovku níž. Vzor je první krok Chroboxu (vysypat hlavu) a Inbox ve Structured. |
| **Spodní panely zavírá i tlačítko Zpět** | Panel se zavírá ťuknutím vedle, stažením za horní pruh, Escape a hardwarovým Zpět - to se na Androidu čeká a jinak by se pod panelem odešlo z obrazovky. Panely se hlásí do zásobníku vrstev (`back-stack.ts`), Zpět zavře tu nejvyšší dřív, než sáhne na historii. Nic se v nich samo nefokusuje (klávesnice by zakryla půl panelu), kromě pole v Zapsat. |
| **Terče na velikost prstu** | Zaškrtávátka, úchyty a koše v listu mají klikací plochu 44 px, i když je vidět jen malý čtvereček (Android doporučuje 48 dp; dřív 18-20 px a v papíru 14 px). Řádky bloků a priorit mají nejmíň 48 px. |
| **Google Kalendář přes systémový kalendář Androidu, ne přes Google API** | Ve WebView přihlášení přes Google neprojde a obnova tokenu by chtěla server s tajemstvím, zatímco repo i balíky jsou veřejné. Zrcadlí vždy jen jedno zařízení (`prefs.calendarWriter`), ostatní to můžou převzít. |
| **Dialog nesmí záviset na `onOpenChange`** | Volající ho často předává přímo v JSX. Když byl v závislostech efektu, běžel efekt po každém překreslení a vracel fokus na první pole: v úpravě atomu šel do Popisu jen první znak a zbytek se dopsal do Nadpisu. Handler je proto v refu a efekt hlídá jen `open` a `mounted`. |
| **Číselná pole ukládaná při psaní jsou `WholeInput`** | Pole řízené uloženou hodnotou nejde vymazat, takže z váhy 1 se přepsáním na 5 stalo 15. `WholeInput` si rozepsaný text drží sám. |
| **Přejetí mezi sekcemi stojí na `touch-action` na `main`** | Bez `pan-y` si vodorovný tah vezme prohlížeč, pošle `pointercancel` a `pointerup` nikdy nepřijde. Syntetické PointerEventy tohle neukážou, gesta se musí zkoušet skutečným dotykem (`Input.dispatchTouchEvent`). |
| **Zámek rolování je počítadlo** | Dvě okna zavřená naráz si „předchozí hodnotu" vrátila v opačném pořadí a stránka zůstala zamčená. Viz `ui/scroll-lock.ts`. |
| **Prázdný brain dump má vždy řádek** | Když poslední řádek odešel do mřížky nebo trojky, dump zůstal úplně bez pole a nedalo se do něj psát. Uložení teď prázdný seznam řádků doplní jedním prázdným. |

---

## 4. Známá omezení

- **Bez účtu appka nejede.** Data jsou v databázi účtu; první přihlášení potřebuje signál, potom appka jede i offline a synchronizuje se později.
- **Smazání uzlu a projektu je nevratné** (dialog aspoň ukáže, co všechno zmizí). ToDo a time box nabízejí Vrátit.
- **Přetahovat jde jen ve vlastním pořadí** — v řazení podle názvu nebo postupu úchyty zmizí, protože puštěný řádek by okamžitě odskočil zpátky.
- **Ploché „Úkoly" napříč projekty se přetahovat nedají** — míchají rodiče i podúkoly do jednoho seznamu, takže pořadí v nich nemá kam se uložit.
- **Přílohy u úkolů nejsou** (referenční aplikace je má).
- **Historie postupu se nedá zpětně opravit** — otisk vzniká v den změny.
- **Termíny ani time box nic nepřipomínají** — appka neposílá notifikace, takže propadlý termín je vidět jen uvnitř ní.
- **Bloky time boxu se neopakují** — blok platí pro jeden den; „každé úterý v 9" se musí naklikat znovu (dá se přesunout na jiný den, ne rozkopírovat).
- Grafy nemají textovou alternativu (tabulku hodnot) pro čtečky, jen `aria-label`.
- **Návrhy z brain dumpu potřebují vlastní klíč** (Claude nebo Gemini) a text brain dumpu při nich odchází Anthropicu, respektive Googlu. Klíč se nesynchronizuje, takže se na každém zařízení zadává znovu - a do repozitáře nepatří, ten je veřejný.

---

## 5. Návrhy do budoucna

### 5.1 Databáze a účty (hotovo)

Účty a synchronizace běží, přihlášení je od 14. 10. 2026 povinné. Návrh je
v [DATABAZE.md](DATABAZE.md): Supabase (Postgres + přihlášení + RLS), offline
napřed, jedna tabulka záznamů s JSONem a pravidla, jak se data z telefonu
převezmou do účtu (`lib/account-merge.ts`). Skutečné chování popisuje
[IMPLEMENTACE_SYNCHRONIZACE.md](IMPLEMENTACE_SYNCHRONIZACE.md). Dřívější plán
se SQLite, Prismou a Server Actions padl - statický export žádný server nemá.

### 5.2 Vizuál podle harnessu a 21st.dev

Připraveno: `components.json`, `cn()` (clsx + tailwind-merge), shadcn CSS proměnné v `globals.css`, `components/ui/` se stejným API jako shadcn. Výměna primitiv (Dialog, Button, Card, Select) za komponenty z 21st.dev by neměla sáhnout do volajícího kódu. Nejvíc by si polepšily: dialogy (Radix + animace), select, toast, prázdné stavy.

### 5.3 Funkční nápady

| Nápad | Poznámka |
|---|---|
| **Undo / koš** | 30denní soft-delete místo tvrdého mazání |
| **Cíle na metriku** | „chci 10 cold calls denně" — vedle rekordu i denní cíl a jeho plnění |
| **Týdenní / měsíční rekordy** | teď je rekord jen denní; týdenní součet je přirozené rozšíření |
| **Připomínka na sérii** | notifikace, když se blíží půlnoc a dnešek je bez microwinu; pozor, PushWin padl jako „až moc" a tohle tlačí stejným směrem |
| **Propojení projektů a stromu** | posun úkolu by mohl volitelně zapsat i záznam do metriky (např. „X kliků za den") |
| **Přílohy a odkazy u úkolů** | referenční aplikace je má |
| **Grafy jako tabulka** | přepínač „zobrazit data" kvůli přístupnosti |
| **E2E testy (Playwright)** | doménová logika je pokrytá, proklik UI zatím ne |

### 5.4 Drobnosti

- Heatmapa v analýze je natvrdo na 18 týdnů — udělat volitelné (rok / vše).
- „Tempo %/den" počítá lineárně do deadlinu; šlo by ukázat i skluz proti ideální čáře přímo v grafu.
- Prahové barvy: projekt po termínu je červený, ale graf to nereflektuje.

---

## 6. Orientace v kódu

```
src/lib/
  types.ts            datový model (strom, projekty, otisky)
  domain.ts           PRAVIDLA MICROWINŮ - rekordy, vyhodnocení zápisu, popisky s X
  actions.ts          přechody stavu stromu (+ syncTodayMicrowin)
  projects.ts         výpočty postupu, řady pro graf, filtry
  project-actions.ts  CRUD projektů a úkolů (+ snapshotProject)
  stats.ts            série, kalendář roku, přehled winů
  todos.ts            jednoduchý seznam (přidat, odškrtnout, termín, mizení)
  timeblocks.ts       časové bloky (překryvy, hledání volna, stopy z ToDo)
  timebox.ts          list dne (mřížka půlhodin nad bloky, priority, brain dump)
  atom-tree.ts        rozmístění stromu atomů do plátna (uzly, hrany, šířka)
  calendar.ts         propojení time boxu a ToDo s Google Kalendářem
  ai.ts               návrhy z brain dumpu přes Claude/Gemini (jediné volání ven)
  due-rules.ts        rychlé termíny jako pravidla (za hodinu, nejbližší sobota)
  storage.ts          kopie dat v localStorage (pro chvíle bez signálu)
  prefs.ts            nastavení zobrazení mimo hlavní stav
  icons.ts            katalog ikon pro projekty (emoji + lucide)
  account.ts          účet e-mailem a heslem přes Supabase (knihovna se načítá až při použití)
  account-merge.ts    spojení dat zařízení s účtem (id se nepřerážejí, konflikty, listy dne)
  sync.ts             stav jako záznamy do databáze, rozdíly dvou stavů, propsání záznamů
  sync-engine.ts      pravidla synchronizace a převzetí (testováno proti serveru v paměti)
  sync-runtime.ts     Supabase, localStorage, kdy synchronizovat, stav pro obrazovku
  live-update.ts      živé aktualizace balíku z GitHubu
```

Pravidlo, které se vyplatí držet: **v `lib/` žádný React, v komponentách žádná byznys logika.** Díky tomu jde celé chování microwinů i projektů otestovat bez renderu (`actions.test.ts`, `projects.test.ts`).
