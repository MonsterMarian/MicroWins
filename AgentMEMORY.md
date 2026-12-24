# AgentMEMORY — MicroWins
Aktualizováno: 2026-12-24 16:00

## Cíl repa
Android a webová appka na cíle a den: projekty, strom winů, ToDo, time box, atomy. Data v účtu Supabase, kopie v zařízení.

## Stav a jak spustit
- `npx vitest run` (505 testů), `npm run dev`; APK a OTA viz `ANDROID.md`.
- Repo https://github.com/MonsterMarian/MicroWins, větev `main`, píše do ní i někdo jiný: před pushem pull.

## Hotovo
- 2026-12-24 — Vzhled v4 „Volt“ = obrazovky v3 v odvážné kůži: černobílý základ bez nádechu, volt ve velkých plochách (hrdinská karta `mw-hero`, tlačítka, místo v liště), inverzní výběr, těžká zúžená čísla. První v4 (uhel + oranžová + limetka, jen výměna barev) uživatel odmítl jako „mega shit“ a je smazaná; poučení v `docs/navrh-v4.md`. Přepínač vzhledů má 2 × 2 dlaždice.
- 2026-12-24 — v3, druhé kolo (jen v3, v1/v2 po pixelech beze změny na 44 obrazovkách): datum pod „Dnes“, detail projektu má v liště Statistiky/Upravit/„⋯“ (Milníky, archiv, mazání v `ActionSheet`) a Zbývá/Tempo/Uplynulo v `Figures`, plovoucí tlačítko nezakrývá konec stránky, větší zásah zaškrtávátka v time boxu, hotový úkol bez ikony má fajfku uprostřed. Popis v `docs/navrh-v3.md`.
- 2026-12-23 — Vzhledy v1/v2/v3 sloučené do `main` a přepínatelné v Nastavení → Vzhled → Verze vzhledu (výchozí původní, volba jen v zařízení). Struktura viz `NOTES.md`, řádek „Tři vzhledy v jedné appce“. Ověřeno po pixelech proti původním větvím: 11 obrazovek × tmavé/světlé × 3 vzhledy, 0 rozdílů.
- 2026-12-21 — v3 dodělaná (`design-v3`): kolečko s ryskami místo jezdce v detailu úkolu (`ui/ruler.tsx`, krok `niceStep`, cvaknutí na rysku), ikony bez dlaždic i v hlavičkách, týdenní graf jen v Dnes (Strom má jen dnešní microwiny), dialogy a panely 20 px, skupiny 12 px.
- 2026-12-21 — Vzhled v3 ve větvi `design-v3`, profesionální místo hravého (cihly zamítnuté jako dětské): jedna spodní lišta Dnes / Projekty / Time box / Strom / Analýza (`lib/nav.ts`, přeskládá se podržením), název místa v hlavičce, `WeekWins` místo `WinWall`, `Figures` místo řady dlaždic, čísla v běžné šířce, menší zaoblení, bez teček, lesku a přehoupnutí. Návrh a odkud brát podklady (videa, oceněné appky): `docs/navrh-v3.md`.
- 2026-12-21 — Denní přičítání: v Nastavení úkolu přepínač „Přidávat samo každý den“, v 0:01 přibude krok úkolu (i za dny, kdy byla appka zavřená), zastaví se na cíli a v archivu. Dopočítává se v zařízení, do deníku synchronizace nejde (viz `NOTES.md`).
- 2026-12-21 — Vzhled v2, designové review (`design-v2`): bílá jen na hlavním tlačítku, vybraná záložka má `--segment`; spodní lišta Domů / Strom / Analýza s popisky; skluz slovem místo jantaru; Strom má strom nad milníky; nový úkol má méně časté volby v `Disclosure`; mapa atomů se otevírá čitelně (`readableCamera`).
- 2026-12-21 — Vzhled v2, druhé kolo (`design-v2`): nastavení, time box, atomy, dialogy, statistiky a přihlášení ve stejném vzhledu. Společné prvky v `components/ui`: `SwitchRow`/`SwitchGroup`, `Choice`/`Chip`, `ActionSheet`, `TabPills`; řádek ToDo má jedno „⋯“. Z `main` přenesené denní přičítání.
- 2026-12-21 — Vzhled v2 ve větvi `design-v2` (podle designových videí stažených do `instagram-liked-downloader`): barvy z loga, písmo Archivo v balíku, stavba z cihel `WinWall` (Přehled + Strom), posuvná pilulka záložek i spodní lišty, `HoldButton` na nevratné mazání, jedno „⋯“ místo tří ikon v řádku stromu.
- 2026-12-17 — Změna z jiného zařízení je v otevřené appce do 5 s (dřív až 2 min), změna odejde i při zavření appky hned po ní a Odhlásit platí jen pro to zařízení. Živé aktualizace: po nepovedeném startu se vrátí web z APK, staré balíky se mažou, nasazuje se až po minutě mimo appku.
- 2026-12-10 — Desetinná čísla v úkolech (červená poznámka „přidávat o 0,5“): cíl, hodnota a krok se ukládají na 4 desetinná místa (`taskAmount` v utils, i při načtení ve `storage.ts`), váha zůstává celá. Pole Hotovo/krok/cíl mají `inputMode=decimal`, posuvník jede po kroku pod 1. Ověřeno v izolovaném Chromu PŘED/PO.
- 2026-12-09 (kolo 2) — Limity podle uživatele: čísla do 999 999 999 999 (`NUMBER_MAX`, 12 číslic; kompaktně „999,9 mld.“), váha úkolu max 100 (`WEIGHT_MAX`), rychlé termíny max 80 let (29 220 dní / 42 076 800 min) a popis se přepočte na dny s mezerou v tisících. Hlavička detailu projektu: název na vlastním řádku pod ikonami (dřív „Nej…“). Dialog Milníky: název na celou šířku, roste (`AutoTextarea`), datum a koš pod ním. Pole „Menší kus“ v atomech roste s textem.
- 2026-12-09 — Dlouhé texty a obří čísla už nevylézají z obrazovky: `overflow-wrap:anywhere` na `body`, strop čísel 999 999 999 (`NUMBER_MAX` v `parseNumber`, `maxLength` číselných polí, `WholeInput max`), jednotka max 24 znaků, kompaktní čísla (`formatCompact`: „999,9 mil.“) v řádku úkolu, stepperu, kruhu statistik a odznacích stromu; line-clamp/truncate u jednotky, výhry dne a drobečků. Pravidla termínů: minuty/dny mají strop (dřív „NaN“), datum v jiném roce ukazuje rok.
- 2026-11-04 — Průchod appkou v Chromu, opravené bugy: fokus v dialozích (Popis se psal do Nadpisu atomu), Váha a krok nešly přepsat (1 → 15), váha 0 se dialogem měnila na 1, „+-13,7 %“ v přehledu, Zpět po smazání úkolu, převěšení kusu pod úkol s postupem, zámek rolování po Zpět, Enter v Zadat hodnotu, přejetí mezi sekcemi skutečným dotykem.
- 2026-11-04 — `NOTES.md` a `README.md` srovnané se stavem kódu: pryč zrušené zálohy, záložka Plán a týdenní pohled, přidaný kalendář a účty.

## Rozpracováno
- Uživatel zkouší vzhledy na telefonu. Až vybere, ostatní smazat (postup v `NOTES.md`, pro v4 v `docs/navrh-v4.md`); do té doby každou změnu obrazovky udělat ve v1, v2 a v3 (v4 sdílí obrazovky v3).
- Data uložená před stropy (čísla nad stropem, váha nad 100) zůstanou, jak jsou; čísla se zobrazí kompaktně.
- Na telefonu neověřeno: přejetí mezi sekcemi (ověřeno emulovaným dotykem v Chromu), `touch-action` ve WebView.

## Další kroky
- Rozhodnout s uživatelem: rozsekání úkolu s postupem dělá kopii se stejným názvem a procenta se půlí (71 % → 35 %). Je to zdokumentované chování, ne chyba.
- Formuláře se při stažení změn nově nevynulují; ověřené jen čtením kódu, ne proti serveru.

## Rozhodnutí a poznámky
- Web appky běží i na https://slashunderscore.com/mw/app/ : `next.config.ts` bere `basePath` z `MW_BASE_PATH` (jen pro tenhle build; APK a OTA ho nemají). Stejně tak `AUTH_STORAGE_KEY` bere `NEXT_PUBLIC_MW_AUTH_KEY`: web build tam má výchozí klíč supabase-js, takže sdílí jedno přihlášení s /bn a /mw (bez toho appka na webu chtěla nové přihlášení). Telefon dál `microwins:auth`. Staví a kopíruje ho `node scripts/build-mw-app.ts` v repu slashunderscore (odloží a vrátí zdejší `out/`). Je to snímek: po změně, kterou má web dostat, spustit skript znovu a pushnout slashunderscore.
- Limity rozhodl uživatel selským rozumem (2026-12-09): peníze potřebují miliardy, termín dál než 80 let nikdo nepotřebuje. Jednotka 24, ToDo 200, blok 120 zůstávají.
- Snímky PŘED/PO jsou mimo repo v `../dlouhe-texty/` (`dlouhe-texty-pred-po.md`, `kolo-2-limity-a-navrhy.md`).
- V `NOTES.md` jsem neověřoval každý řádek tabulky rozhodnutí, jen místa se zrušenými funkcemi. Komentář v `timeblocks.ts` „žádné napojení na kalendář“ je zastaralý.

## Log (posledních ~30)
- 2026-12-24 16:00 — „v4 vypadá mega shit, smaž a udělej něco bold“ → nová v4 „Volt“ (viz Hotovo); 505 testů, tsc a build OK, v1–v3 po pixelech beze změny (66 obrazovek), OTA. Na telefonu NEOVĚŘENO.
- 2026-12-24 15:38 — „udělej v4 = v3 s odvážnějšími barvami, zjisti proč je to AI slop“ → viz Hotovo; 505 testů, tsc a build OK, v1–v3 po pixelech beze změny (66 obrazovek), kontrast WCAG spočítaný, OTA. Na telefonu NEOVĚŘENO.
- 2026-12-24 15:00 — „pokračuj ve v3, ať líp vypadá a líp se ovládá, co nejpraktičtější“ → viz Hotovo; 504 testů, tsc a build OK, dotykem ověřené „⋯“ s dialogy a zásah zaškrtávátka, OTA. Na telefonu NEOVĚŘENO (nebyl připojený).
- 2026-12-23 21:57 — „mergni design větve a dej do nastavení přepínač, ať se na to podívám na telefonu“ → viz Hotovo; 504 testů, tsc a build OK, OTA. Na telefonu NEOVĚŘENO (nebyl připojený).
- 2026-12-21 16:39 — „udělej tu v3“ → dodělané body z Co dál v `docs/navrh-v3.md`; tsc 0, 496 testů, build OK, kolečko ověřené tahem, cuknutím i klávesnicí; na telefonu nezkoušeno.
- 2026-12-21 16:31 — „dodělej plán, cihly jsou dětské, chci profesionální appku, pak to naprogramuj; napiš, odkud brát podklady“ → přepsaný `docs/navrh-v3.md`, v3 naprogramovaná ve `design-v3`; tsc 0, 494 testů, build OK, Playwright kontroly navigace OK; na telefonu nezkoušeno.
- 2026-12-21 16:06 — „udělej návrh v .md na v3, odvážnější, podle obrazu z videí a oceněných Android appek“ → `docs/navrh-v3.md` a makety v `docs/navrh-v3/`; kód beze změny, na telefonu se nic nezkoušelo.
- 2026-12-21 15:47 — „udělej si review jako strict designer“ → nálezy opravené, viz Hotovo; 490 testů, tsc a build OK, v Chromu tmavé i světlé, 360 px a PC. V telefonu NEOVĚŘENO.
- 2026-12-21 15:39 — „pokračuj v developmentu v2 na té nové branchi“ → sloučen `main`, převedené zbylé obrazovky; 487 testů, tsc a build OK, v Chromu nabídka ToDo, přepínače, záložky, délka bloku, 340 px a PC bez přetečení. V telefonu NEOVĚŘENO.
- 2026-12-21 15:05 — „do originálu auto increase o krok každý den v 0:01“ → `applyAutoIncrease`, přepínač v detailu úkolu; 484 testů, tsc OK, v Chromu s posunutými hodinami 86 → 91 v 0:01 a po 3 dnech zavřené appky 106, OTA. V telefonu NEOVĚŘENO.
- 2026-12-21 14:55 — „postav nové microwins podle videí o designu, jako novou verzi“ → worktree `../MicroWins-v2`, větev `design-v2`; 482 testů, tsc a build OK, snímky tmavé/světlé/340 px/PC bez přetečení, vypnuté animace respektované.
- 2026-12-17 20:10 — „rozbil jsi DB, microwins se neaktualizuje na telefonu“ → DB byla v pořádku a změna z PC v ní byla tutéž minutu; otevřená appka se ptala jednou za 2 min. `POLL_MS` 5 s bez blikání stavu, odeslání při odchodu z appky, odhlášení `scope: "local"`. Nový `sync-runtime.test.ts` (na starém kódu padal), 479 testů, tsc OK, OTA 2026.12.17.19.07. BetterNotes, S/_ave a web /bn při odhlášení pořád ruší přihlášení všude.
- 2026-12-11 14:05 — „ať se offline změny odešlou hned, jak jsem online“ → `syncNow` při fázi offline a neodeslaných změnách zkouší znovu každých 5 s (`online` ve WebView nespolehlivé); 470 testů, tsc OK, OTA 2026.12.11.13.59. V telefonu NEOVĚŘENO.
- 2026-12-10 12:07 — „/mw/app chce přihlášení, i když jsem přihlášený“ → klíč session z `NEXT_PUBLIC_MW_AUTH_KEY` (jen web build); 470 testů, tsc OK.
- 2026-12-10 12:01 — (ze session slashunderscore) „celou appku na webu /mw“ → `basePath` z `MW_BASE_PATH` v `next.config.ts`; APK beze změny.
- 2026-12-09 14:36 — „necentrované číslo, Menší kus roztažený, limity selským rozumem, návrhy, vynechaná pole, nový doc“ → centrování bylo v kódu, ve starém dokumentu zastaralý snímek (vyměněn); limity, hlavička projektu, dialog Milníky, Menší kus; 468 testů, tsc OK, OTA 2026.12.09.13.35
- 2026-12-09 10:47 — „oprav všude, kde jde napsat obří string/číslo, s před/po screenshoty“ → 20 scénářů v mobilním Chromu, opravy přetečení a stropy čísel; 468 testů, tsc OK, balík OTA 2026.12.09.10.13.
- 2026-11-04 14:01 — „otestuj MW a mpL v prohlížeči, najdi bug v projektech“ → 10 oprav, 463 testů, klikač 4 100+ kroků bez pádu, balík OTA; poslední regresní běh ukončil systém pro nedostatek paměti.
- 2026-11-04 12:29 — „updejtni MD soubory“ → NOTES a README opravené; 462 testů prošlo, žádný balík (jen dokumentace).
- 2026-12-10 09:41 — červená poznámka MW: přidávat po 0,5 → desetinné cíl/hodnota/krok, OTA 2026.12.10.08.40.
